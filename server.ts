import dotenv from 'dotenv';
// README tells users to put the key in .env.local, but plain `dotenv/config`
// only reads `.env`. Load both (.env.local takes priority).
dotenv.config({ path: '.env.local' });
dotenv.config();
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import {
  askCitizenAssistant,
  explainEligibilityWithLLM,
  getPrimaryGeminiModel,
  hasGeminiKey,
  matchSpokenOption,
  normalizeAudioMime,
  transcribeAudio,
} from './server/geminiService.ts';
import {
  APPLICATION_RECORDS,
  SCHEME_RECORDS,
  SEVA_CENTER_RECORDS,
  evaluateHouseholdEligibility,
  type EligibilityAnswers,
  type LanguageCode,
} from './server/welfareData.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function normalizeLanguage(lang: unknown): LanguageCode {
  if (lang === 'hi' || lang === 'mr' || lang === 'en') {
    return lang;
  }
  return 'en';
}

function getErrorStatus(err: unknown): { status: number; message: string } {
  const e = err as { statusCode?: number; status?: number; message?: string };
  const status = e?.statusCode || e?.status || 500;
  const rawMessage = e?.message || 'Unexpected server error';

  // Always log the real error server-side so it is never silently swallowed.
  console.error('[assistant] request failed ->', status, rawMessage.slice(0, 500));

  // Only blame the key when Google actually says so (a plain 400 can be many things).
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('API key not valid')) {
    return {
      status: 401,
      message:
        'Gemini API key appears invalid. Please verify GEMINI_API_KEY in Settings > Secrets or your local .env.local file.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      message:
        'Gemini API permission denied. Please verify your API key (and that the Gemini API is enabled for it).',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message:
        'Free-tier rate limit reached. Please wait a few seconds and try again.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 502,
      message:
        'The configured Gemini model was not found. Set GEMINI_MODEL to a valid model ID (see https://ai.google.dev/gemini-api/docs/models).',
    };
  }

  return { status, message: rawMessage };
}

const MAX_QUESTION_CHARS = 500;
const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // ~4 MB: a 15 s voice clip is well below this

/** Tiny in-memory per-IP limiter. Protects the free Gemini quota from being drained by one client. */
function rateLimit(max: number, windowMs = 60_000) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    next();
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1); // correct client IPs behind Cloud Run / a reverse proxy
  app.use(express.json({ limit: '100kb' }));
  const aiLimiter = rateLimit(20); // per IP per minute, for every route that calls Gemini

  // Health check
  app.get('/api/health', (_req, res) => {
    const hasGemini = hasGeminiKey();
    const hasOllama = Boolean(process.env.OLLAMA_MODEL);

    res.json({
      status: 'ok',
      llmProvider: hasGemini
        ? `gemini (${getPrimaryGeminiModel()})`
        : hasOllama
        ? `ollama (${process.env.OLLAMA_MODEL})`
        : 'unconfigured',
    });
  });

  // Schemes catalog endpoint with category + query filter
  app.get('/api/schemes', (req, res) => {
    const category = String(req.query.category || 'all').toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();

    const filtered = SCHEME_RECORDS.filter((scheme) => {
      const catOk = category === 'all' || scheme.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        scheme.titleEnglish.toLowerCase().includes(q) ||
        scheme.titleHindi.toLowerCase().includes(q) ||
        scheme.titleMarathi.toLowerCase().includes(q) ||
        scheme.titleLocal.toLowerCase().includes(q) ||
        scheme.summary.en.toLowerCase().includes(q) ||
        scheme.summary.hi.toLowerCase().includes(q) ||
        scheme.summary.mr.toLowerCase().includes(q) ||
        scheme.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });

    res.json({ schemes: filtered, total: filtered.length });
  });

  // Single scheme detail endpoint
  app.get('/api/schemes/:id', (req, res) => {
    const scheme = SCHEME_RECORDS.find((s) => s.id === req.params.id);
    if (!scheme) {
      res.status(404).json({ error: 'Scheme not found' });
      return;
    }
    res.json({ scheme });
  });

  // Server-side household eligibility rules evaluation (same shared engine the browser uses)
  app.post('/api/eligibility/evaluate', (req, res) => {
    const answers = req.body as Partial<EligibilityAnswers>;
    if (!answers || !answers.occupation || !answers.incomeBracket) {
      res.status(400).json({ error: 'Incomplete household eligibility profile' });
      return;
    }
    res.json(evaluateHouseholdEligibility(answers));
  });

  // Application status lookup
  app.get('/api/applications/:refId', (req, res) => {
    const query = req.params.refId.trim().toUpperCase();
    const record = APPLICATION_RECORDS.find((a) => a.refId === query);
    if (!record) {
      res.status(404).json({
        error: `No application found for reference ID ${query}`,
        sampleIds: APPLICATION_RECORDS.map((a) => a.refId),
      });
      return;
    }
    res.json({ application: record });
  });

  // Local Gram Seva & Facilitation Centers
  app.get('/api/centers', (req, res) => {
    const district = String(req.query.district || 'all');
    const centers = SEVA_CENTER_RECORDS.filter(
      (c) => district === 'all' || c.district.toLowerCase() === district.toLowerCase()
    );
    res.json({ centers });
  });

  // Free-tier LLM citizen Q&A endpoint
  app.post('/api/assistant/ask', aiLimiter, async (req, res) => {
    const question = String(req.body?.question || '').trim().slice(0, MAX_QUESTION_CHARS);
    const language = normalizeLanguage(req.body?.language);

    if (!question) {
      res.status(400).json({ error: 'Please enter or speak a question.' });
      return;
    }

    try {
      const reply = await askCitizenAssistant(question, language);
      res.json(reply);
    } catch (err) {
      const { status, message } = getErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Free-tier LLM eligibility explanation endpoint
  app.post('/api/assistant/explain-eligibility', aiLimiter, async (req, res) => {
    const answers = req.body?.answers as EligibilityAnswers | undefined;
    const language = normalizeLanguage(req.body?.language);

    if (!answers || !answers.occupation) {
      res.status(400).json({ error: 'Household answers are required.' });
      return;
    }

    try {
      const result = await explainEligibilityWithLLM(answers, language);
      res.json(result);
    } catch (err) {
      const { status, message } = getErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Voice: speech-to-text fallback for browsers without built-in recognition
  // (the client sends the recorded clip as the raw request body).
  app.post(
    '/api/voice/transcribe',
    aiLimiter,
    express.raw({ type: ['audio/*', 'video/webm'], limit: MAX_AUDIO_BYTES }),
    async (req, res) => {
      const mimeType = normalizeAudioMime(req.headers['content-type']);
      const audio = req.body as Buffer;
      if (!mimeType || !Buffer.isBuffer(audio) || audio.length < 1000) {
        res.status(400).json({ error: 'No usable audio received. Please try speaking again.' });
        return;
      }
      try {
        const transcript = await transcribeAudio(
          audio,
          mimeType,
          normalizeLanguage(req.query.lang)
        );
        res.json({ transcript });
      } catch (err) {
        const { status, message } = getErrorStatus(err);
        res.status(status).json({ error: message });
      }
    }
  );

  // Voice: map a spoken answer to one of a questionnaire step's options.
  app.post('/api/voice/match-option', aiLimiter, async (req, res) => {
    const transcript = String(req.body?.transcript || '').trim().slice(0, MAX_QUESTION_CHARS);
    const question = String(req.body?.question || '').trim().slice(0, 300);
    const options: { value: string; label: string }[] = Array.isArray(req.body?.options)
      ? req.body.options
          .slice(0, 8)
          .map((o: { value?: unknown; label?: unknown }) => ({
            value: String(o?.value ?? '').slice(0, 40),
            label: String(o?.label ?? '').slice(0, 120),
          }))
          .filter((o: { value: string }) => o.value)
      : [];
    if (!transcript || options.length < 2) {
      res.status(400).json({ error: 'A transcript and at least two options are required.' });
      return;
    }
    try {
      res.json(
        await matchSpokenOption(transcript, question, options, normalizeLanguage(req.body?.language))
      );
    } catch (err) {
      const { status, message } = getErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Scheme Saathi server running on http://localhost:${PORT}`);
  });
}

createApp();
