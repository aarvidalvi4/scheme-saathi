import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguageCode } from '../data/schemes';

/* ------------------------------------------------------------------ */
/* Minimal typings for the (still prefixed) Web Speech recognition API */
/* ------------------------------------------------------------------ */
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  isFinal: boolean;
  0: RecognitionAlternative;
}
interface RecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => SpeechRecognitionInstance;

const LANG_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

export type VoiceState = 'idle' | 'starting' | 'listening' | 'processing';

const MAX_RECORDING_MS = 15_000;
const NO_SPEECH_TIMEOUT_MS = 7_000;
const SILENCE_AFTER_SPEECH_MS = 1_600;
const SPEECH_RMS_THRESHOLD = 0.02;

type MessageKey =
  | 'unsupported'
  | 'permission'
  | 'noMic'
  | 'noSpeech'
  | 'tooShort'
  | 'network'
  | 'transcribeFailed'
  | 'generic';

const VOICE_MESSAGES: Record<LanguageCode, Record<MessageKey, string>> = {
  en: {
    unsupported: 'Voice input is not supported on this browser. Please type your question instead.',
    permission:
      'Microphone is blocked. Allow microphone access for this site in your browser settings (the lock icon near the address bar), then try again.',
    noMic: 'No microphone was found. Please connect one, or type your question.',
    noSpeech: 'I did not hear anything. Tap the microphone and speak again.',
    tooShort: 'That was too short to understand. Please try again.',
    network: 'Voice recognition needs an internet connection. Please check it and try again.',
    transcribeFailed: 'I could not understand the recording. Please try again, or type your question.',
    generic: 'Voice input hit a problem. Please try again, or type your question.',
  },
  hi: {
    unsupported: 'इस ब्राउज़र में आवाज़ से इनपुट उपलब्ध नहीं है। कृपया अपना प्रश्न टाइप करें।',
    permission:
      'माइक्रोफ़ोन अवरुद्ध है। ब्राउज़र सेटिंग्स (पता बार के पास ताला आइकन) में इस साइट के लिए माइक्रोफ़ोन की अनुमति दें, फिर दोबारा कोशिश करें।',
    noMic: 'कोई माइक्रोफ़ोन नहीं मिला। कृपया माइक्रोफ़ोन जोड़ें या प्रश्न टाइप करें।',
    noSpeech: 'कुछ सुनाई नहीं दिया। माइक्रोफ़ोन दबाकर फिर से बोलें।',
    tooShort: 'आवाज़ बहुत छोटी थी। कृपया फिर से बोलें।',
    network: 'आवाज़ पहचान के लिए इंटरनेट चाहिए। कृपया जांचकर फिर कोशिश करें।',
    transcribeFailed: 'रिकॉर्डिंग समझ नहीं आई। कृपया फिर कोशिश करें या प्रश्न टाइप करें।',
    generic: 'आवाज़ इनपुट में समस्या आई। कृपया फिर कोशिश करें या प्रश्न टाइप करें।',
  },
  mr: {
    unsupported: 'या ब्राउझरमध्ये आवाजाद्वारे इनपुट उपलब्ध नाही. कृपया प्रश्न टाइप करा.',
    permission:
      'मायक्रोफोन ब्लॉक आहे. ब्राउझर सेटिंग्जमध्ये (पत्ता बारजवळील कुलूप चिन्ह) या साइटसाठी मायक्रोफोनची परवानगी द्या आणि पुन्हा प्रयत्न करा.',
    noMic: 'मायक्रोफोन सापडला नाही. कृपया मायक्रोफोन जोडा किंवा प्रश्न टाइप करा.',
    noSpeech: 'काही ऐकू आले नाही. मायक्रोफोन दाबून पुन्हा बोला.',
    tooShort: 'आवाज खूप लहान होता. कृपया पुन्हा बोला.',
    network: 'आवाज ओळखण्यासाठी इंटरनेट हवे. कृपया तपासून पुन्हा प्रयत्न करा.',
    transcribeFailed: 'रेकॉर्डिंग समजले नाही. कृपया पुन्हा प्रयत्न करा किंवा प्रश्न टाइप करा.',
    generic: 'आवाज इनपुटमध्ये अडचण आली. कृपया पुन्हा प्रयत्न करा किंवा प्रश्न टाइप करा.',
  },
};

interface CaptureController {
  /** Finish gracefully and deliver what was heard. */
  stop: () => void;
  /** Throw everything away (unmount, language change). */
  cancel: () => void;
}

function pickRecorderMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}


/**
 * Browsers record WebM/Opus (Chrome, Firefox) or MP4/AAC (Safari), but WAV is the one format every
 * Gemini audio doc lists as supported. So convert to 16 kHz mono 16-bit WAV before uploading.
 * A 15 s clip is only ~480 KB. If decoding fails, the original recording is sent unchanged.
 */
async function toWav16k(blob: Blob): Promise<Blob> {
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx || typeof OfflineAudioContext === 'undefined') return blob;
  const ctx = new Ctx();
  try {
    const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
    const rate = 16000;
    const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination); // mixes any stereo input down to mono
    source.start();
    const pcm = (await offline.startRendering()).getChannelData(0);

    const buffer = new ArrayBuffer(44 + pcm.length * 2);
    const view = new DataView(buffer);
    const writeText = (offset: number, text: string) => {
      for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
    };
    writeText(0, 'RIFF');
    view.setUint32(4, 36 + pcm.length * 2, true);
    writeText(8, 'WAVE');
    writeText(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM header size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true); // byte rate
    view.setUint16(32, 2, true); // block align
    view.setUint16(34, 16, true); // bits per sample
    writeText(36, 'data');
    view.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) {
      const v = Math.max(-1, Math.min(1, pcm[i]));
      view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Blob([buffer], { type: 'audio/wav' });
  } catch {
    return blob;
  } finally {
    ctx.close().catch(() => undefined);
  }
}

export function useSpeechAudio(language: LanguageCode) {
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [transcript, setTranscript] = useState('');
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const fallbackTimerRef = useRef<number | null>(null);
  const captureRef = useRef<CaptureController | null>(null);
  const sessionRef = useRef(0);
  const languageRef = useRef(language);
  languageRef.current = language;
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Voices load asynchronously in most browsers; cache them as they arrive.
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    setActiveAudioId(null);
  }, []);

  const speak = useCallback(
    (id: string, text: string, langOverride?: LanguageCode) => {
      if (activeAudioId === id) {
        stopSpeaking();
        return;
      }

      stopSpeaking();
      const targetLang = langOverride ?? language;
      setActiveAudioId(id);

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = LANG_LOCALE_MAP[targetLang];
          utterance.rate = 0.94;
          utterance.pitch = 1;

          const voices = voicesRef.current.length
            ? voicesRef.current
            : window.speechSynthesis.getVoices();
          const matchedVoice = voices.find((v) =>
            v.lang.toLowerCase().startsWith(targetLang)
          );
          if (matchedVoice) {
            utterance.voice = matchedVoice;
          }

          utterance.onend = () => {
            setActiveAudioId((curr) => (curr === id ? null : curr));
          };
          utterance.onerror = () => {
            setActiveAudioId((curr) => (curr === id ? null : curr));
          };

          window.speechSynthesis.speak(utterance);

          // Safety fallback in headless/muted environments where onend may not fire
          const approxDurationMs = Math.min(Math.max(text.length * 65, 3500), 18000);
          fallbackTimerRef.current = window.setTimeout(() => {
            setActiveAudioId((curr) => (curr === id ? null : curr));
          }, approxDurationMs);
          return;
        } catch {
          // Fall through to visual timer playback
        }
      }

      fallbackTimerRef.current = window.setTimeout(() => {
        setActiveAudioId((curr) => (curr === id ? null : curr));
      }, 4500);
    },
    [activeAudioId, language, stopSpeaking]
  );

  /* ---------------------------- voice input ---------------------------- */

  const fail = useCallback((session: number, key: MessageKey | null) => {
    if (session !== sessionRef.current) return;
    captureRef.current = null;
    setVoiceState('idle');
    setInterimTranscript('');
    setVoiceNote(key ? VOICE_MESSAGES[languageRef.current][key] : null);
  }, []);

  const deliver = useCallback((session: number, text: string, onResult: (t: string) => void) => {
    if (session !== sessionRef.current) return;
    captureRef.current = null;
    setVoiceState('idle');
    setInterimTranscript('');
    setTranscript(text);
    onResult(text);
  }, []);

  /**
   * Fallback path: record the microphone and let the server transcribe it with Gemini.
   * Works on browsers with no SpeechRecognition (Firefox, many in-app browsers) and when the
   * built-in recogniser cannot handle the language or has no network route.
   */
  const startRecorderCapture = useCallback(
    async (session: number, onResult: (t: string) => void) => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        fail(session, 'unsupported');
        return;
      }

      setVoiceState('starting');
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
      } catch (err) {
        const name = (err as DOMException)?.name;
        fail(
          session,
          name === 'NotAllowedError' || name === 'SecurityError'
            ? 'permission'
            : name === 'NotFoundError' || name === 'OverconstrainedError'
            ? 'noMic'
            : 'generic'
        );
        return;
      }

      if (session !== sessionRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      const mime = pickRecorderMime();
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      let cancelled = false;
      let heardSpeech = false;
      let lastSpeechAt = 0;
      const startedAt = Date.now();
      let audioCtx: AudioContext | null = null;
      let pollTimer: number | null = null;

      const cleanup = () => {
        if (pollTimer) window.clearInterval(pollTimer);
        pollTimer = null;
        stream.getTracks().forEach((t) => t.stop());
        audioCtx?.close().catch(() => undefined);
        audioCtx = null;
      };

      const requestStop = () => {
        if (recorder.state !== 'inactive') recorder.stop();
      };

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        cleanup();
        if (cancelled || session !== sessionRef.current) return;
        if (!heardSpeech) {
          fail(session, 'noSpeech');
          return;
        }
        const type = recorder.mimeType || mime || 'audio/webm';
        const recorded = new Blob(chunks, { type });
        if (recorded.size < 1500) {
          fail(session, 'tooShort');
          return;
        }
        setVoiceState('processing');
        setInterimTranscript('');
        try {
          const upload = await toWav16k(recorded);
          if (session !== sessionRef.current) return;
          const res = await fetch(`/api/voice/transcribe?lang=${languageRef.current}`, {
            method: 'POST',
            headers: { 'Content-Type': upload.type || type },
            body: upload,
          });
          if (session !== sessionRef.current) return;
          const data = (await res.json().catch(() => ({}))) as { transcript?: string };
          if (!res.ok) {
            fail(session, res.status === 429 ? 'generic' : 'transcribeFailed');
            return;
          }
          const text = (data.transcript || '').trim();
          if (!text) {
            fail(session, 'noSpeech');
            return;
          }
          deliver(session, text, onResult);
        } catch {
          fail(session, 'network');
        }
      };

      // Optional silence detection: stop automatically once the person finishes speaking.
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctx) {
          audioCtx = new Ctx();
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 1024;
          audioCtx.createMediaStreamSource(stream).connect(analyser);
          const buf = new Uint8Array(analyser.fftSize);
          pollTimer = window.setInterval(() => {
            analyser.getByteTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i++) {
              const v = (buf[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / buf.length);
            const now = Date.now();
            if (rms > SPEECH_RMS_THRESHOLD) {
              heardSpeech = true;
              lastSpeechAt = now;
            }
            if (heardSpeech && now - lastSpeechAt > SILENCE_AFTER_SPEECH_MS) requestStop();
            else if (!heardSpeech && now - startedAt > NO_SPEECH_TIMEOUT_MS) requestStop();
            else if (now - startedAt > MAX_RECORDING_MS) requestStop();
          }, 120);
        } else {
          heardSpeech = true; // cannot measure, so trust the manual stop / time limit
          pollTimer = window.setInterval(() => {
            if (Date.now() - startedAt > MAX_RECORDING_MS) requestStop();
          }, 500);
        }
      } catch {
        heardSpeech = true;
        pollTimer = window.setInterval(() => {
          if (Date.now() - startedAt > MAX_RECORDING_MS) requestStop();
        }, 500);
      }

      captureRef.current = {
        stop: requestStop,
        cancel: () => {
          cancelled = true;
          requestStop();
          cleanup();
        },
      };
      recorder.start();
      setVoiceState('listening');
    },
    [deliver, fail]
  );

  const startWebSpeechCapture = useCallback(
    (Ctor: RecognitionCtor, session: number, onResult: (t: string) => void) => {
      const recognition = new Ctor();
      recognition.lang = LANG_LOCALE_MAP[languageRef.current];
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let finalText = '';
      let lastHeard = '';
      let errorCode: string | null = null;
      let cancelled = false;

      recognition.onstart = () => {
        if (session === sessionRef.current) setVoiceState('listening');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) finalText += result[0].transcript;
          else interim += result[0].transcript;
        }
        lastHeard = (finalText + interim).trim();
        if (session === sessionRef.current) setInterimTranscript(lastHeard);
      };

      recognition.onerror = (event) => {
        errorCode = event.error;
      };

      recognition.onend = () => {
        if (cancelled || session !== sessionRef.current) return;
        const text = (finalText.trim() || lastHeard).trim();

        if (errorCode && errorCode !== 'no-speech' && errorCode !== 'aborted' && !text) {
          switch (errorCode) {
            case 'not-allowed':
              fail(session, 'permission');
              return;
            case 'audio-capture':
              fail(session, 'noMic');
              return;
            case 'network':
            case 'service-not-allowed':
            case 'language-not-supported':
              // The built-in recogniser cannot do it here, so use server-side transcription.
              void startRecorderCapture(session, onResult);
              return;
            default:
              fail(session, 'generic');
              return;
          }
        }

        if (text) deliver(session, text, onResult);
        else fail(session, errorCode === 'aborted' ? null : 'noSpeech');
      };

      captureRef.current = {
        stop: () => {
          try {
            recognition.stop();
          } catch {
            // already stopped
          }
        },
        cancel: () => {
          cancelled = true;
          try {
            recognition.abort();
          } catch {
            // already stopped
          }
        },
      };

      try {
        recognition.start();
      } catch {
        void startRecorderCapture(session, onResult);
      }
    },
    [deliver, fail, startRecorderCapture]
  );

  const stopVoiceCapture = useCallback(() => {
    captureRef.current?.stop();
  }, []);

  const cancelVoiceCapture = useCallback(() => {
    sessionRef.current += 1;
    captureRef.current?.cancel();
    captureRef.current = null;
    setVoiceState('idle');
    setInterimTranscript('');
  }, []);

  const startVoiceCapture = useCallback(
    (onResult: (spokenText: string) => void) => {
      // Tapping again while listening = "I'm done speaking".
      if (voiceState === 'listening' || voiceState === 'starting') {
        stopVoiceCapture();
        return;
      }
      if (voiceState === 'processing') return;

      // Never let the microphone hear the app's own spoken reply.
      stopSpeaking();
      setVoiceNote(null);
      setTranscript('');
      setInterimTranscript('');

      sessionRef.current += 1;
      const session = sessionRef.current;
      setVoiceState('starting');

      const win = window as unknown as {
        SpeechRecognition?: RecognitionCtor;
        webkitSpeechRecognition?: RecognitionCtor;
      };
      const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (Ctor) startWebSpeechCapture(Ctor, session, onResult);
      else void startRecorderCapture(session, onResult);
    },
    [startRecorderCapture, startWebSpeechCapture, stopSpeaking, stopVoiceCapture, voiceState]
  );

  // Switching language mid-capture would mix locales, so drop the capture.
  useEffect(() => {
    cancelVoiceCapture();
  }, [language, cancelVoiceCapture]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      sessionRef.current += 1;
      captureRef.current?.cancel();
    };
  }, [stopSpeaking]);

  return {
    activeAudioId,
    isListening: voiceState === 'starting' || voiceState === 'listening',
    voiceState,
    interimTranscript,
    transcript,
    voiceNote,
    speak,
    stopSpeaking,
    startVoiceCapture,
    stopVoiceCapture,
    cancelVoiceCapture,
    setTranscript,
  };
}
