# Scheme Saathi

Voice-first guide to Maharashtra / central welfare schemes (English, Hindi, Marathi).
Independent and unofficial. Always confirm rules on the official website before applying.

## Run
```bash
npm install
cp .env.example .env.local   # then add your free Gemini key from Google AI Studio
npm run dev                  # http://localhost:3000
```
Production: `npm run build && npm start`.

## Where things live
| Path | What |
|---|---|
| `shared/schemes.ts` | **Single source of truth** for schemes, seva centers, sample applications. Add a scheme here (incl. `benefitKind`, `officialUrl`). |
| `shared/eligibility.ts` | **Single eligibility engine**, used by both the server and the browser. Add a rule to `RULES` for every new scheme id. Unknown ids never auto-match. |
| `src/data/schemes.ts` | Adds browser-only extras (images) to the shared catalogue. |
| `server.ts`, `server/geminiService.ts` | Express API + Gemini (chat, explanations, speech-to-text fallback, spoken-answer matching). |
| `src/hooks/useSpeechAudio.ts` | Voice input (browser recognition, auto-fallback to server transcription) and read-aloud. |

## Voice input
1. Chrome/Edge/Safari: built-in `SpeechRecognition` with live interim text.
2. No support, no network route, or language unsupported: records the mic and sends it to `POST /api/voice/transcribe` (Gemini).
3. Eligibility questions: "Answer by voice" sends the transcript to `POST /api/voice/match-option`, which maps it to an answer option and moves on hands-free.
4. Assistant replies are read aloud automatically when the question was spoken.

## Adding a scheme
1. Add the record to `SCHEME_CATALOG` in `shared/schemes.ts`.
2. Add its rule to `RULES` in `shared/eligibility.ts` (and any new question to `QUESTIONS` in `EligibilityCheckerScreen.tsx`).
3. Verify the rules against the official source and update the "last checked" date in `eligibility.ts`.

## Safety notes
- Never commit or zip `.env.local`.
- `/api/assistant/*` and `/api/voice/*` are rate-limited (20 req/min/IP) to protect the free Gemini quota.

## Tests
- `npm run test:engine`: eligibility rules (no browser or key needed).
- `tests/e2e/`: browser tests (Python Playwright + a mock Gemini server). Build the app, start `tests/e2e/mock_gemini.mjs`, then run the server with `GOOGLE_GEMINI_BASE_URL=http://localhost:4010 GEMINI_API_KEY=test PORT=3999 NODE_ENV=production npx tsx server.ts` and run `python3 tests/e2e/run.py`. The Web Speech recogniser is stubbed there because headless Chrome has no speech service.
