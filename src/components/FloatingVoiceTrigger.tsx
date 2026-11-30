import {
  ArrowRight,
  Loader2,
  Mic,
  MicOff,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { LanguageCode, WELFARE_SCHEMES } from '../data/schemes';
import { UI_TEXT } from '../data/translations';
import type { VoiceState } from '../hooks/useSpeechAudio';
import { AudioWaveform } from './AudioWaveform';
import { ListenButton } from './ListenButton';

interface AssistantResponse {
  answer: string;
  matchedSchemeIds: string[];
  suggestedAction: string;
  provider?: string;
  model?: string;
}

interface FloatingVoiceTriggerProps {
  language: LanguageCode;
  isListening: boolean;
  voiceState: VoiceState;
  interimTranscript: string;
  isPlayingAudio: boolean;
  activeAudioId: string | null;
  transcript: string;
  voiceNote: string | null;
  onStartVoiceCapture: (onResult?: (spokenText: string) => void) => void;
  onToggleAudio: (id: string, text: string) => void;
  onStopAudio: () => void;
  onOpenScheme: (schemeId: string) => void;
}

const SAMPLE_QUESTIONS: Record<
  LanguageCode,
  { label: string; question: string }[]
> = {
  en: [
    {
      label: 'Small farmer ₹6,000 support?',
      question: 'I have 1.5 acres of farmland. Which farmer schemes can I apply for?',
    },
    {
      label: 'Monthly support for women?',
      question: 'How does the ₹1,500 monthly women scheme work and what documents do I need?',
    },
    {
      label: 'Pucca house or tap water?',
      question: 'We live in a kutcha house without piped water. What help is available?',
    },
  ],
  hi: [
    {
      label: 'छोटे किसान के लिए योजना?',
      question: 'मेरे पास 2 एकड़ खेती है, मुझे कौन सी किसान योजनाओं का लाभ मिल सकता है?',
    },
    {
      label: 'महिला ₹1,500 मासिक सहायता?',
      question: 'महिलाओं को हर महीने ₹1,500 वाली योजना के लिए क्या दस्तावेज़ लगेंगे?',
    },
    {
      label: 'पक्का घर और नल जल योजना?',
      question: 'हम कच्चे घर में रहते हैं, आवास और नल कनेक्शन के लिए कैसे आवेदन करें?',
    },
  ],
  mr: [
    {
      label: 'शेतकऱ्यांसाठी ₹6,000 मदत?',
      question: 'माझ्याकडे २ एकर शेती आहे, मला कोणत्या शेतकरी योजना मिळू शकतात?',
    },
    {
      label: 'लाडकी बहीण ₹1,500 कागदपत्रे?',
      question: 'लाडकी बहीण योजनेसाठी कोणती कागदपत्रे लागतात आणि अर्ज कुठे करावा?',
    },
    {
      label: 'घरकुल व मोफत नळ जोडणी?',
      question: 'आम्ही कच्च्या घरात राहतो, घरकुल आणि जल जीवन नळासाठी काय करावे लागेल?',
    },
  ],
};

export function FloatingVoiceTrigger({
  language,
  isListening,
  voiceState,
  interimTranscript,
  isPlayingAudio,
  activeAudioId,
  transcript,
  voiceNote,
  onStartVoiceCapture,
  onToggleAudio,
  onStopAudio,
  onOpenScheme,
}: FloatingVoiceTriggerProps) {
  const [open, setOpen] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reply, setReply] = useState<AssistantResponse | null>(null);

  const t = UI_TEXT[language];
  const isActive = isListening || isPlayingAudio;
  const isProcessing = voiceState === 'processing';

  // Async callbacks must see the newest audio state, not the one from the render that started them.
  const toggleAudioRef = useRef(onToggleAudio);
  toggleAudioRef.current = onToggleAudio;

  const submitQuestion = async (q: string, speakReply = false) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    setQuestionInput(trimmed);
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, language }),
      });

      const data = (await res.json()) as AssistantResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach Scheme Saathi assistant.');
      }
      setReply(data);
      // Asked by voice, so answer by voice: hands-free for people who may not read well.
      if (speakReply && data.answer) toggleAudioRef.current('assistant-reply', data.answer);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to connect to assistant API.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(questionInput);
  };

  const handleVoiceAsk = () => {
    onStartVoiceCapture((spokenText) => {
      setQuestionInput(spokenText);
      void submitQuestion(spokenText, true);
    });
  };

  const matchedSchemes = (reply?.matchedSchemeIds || [])
    .map((id) => WELFARE_SCHEMES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="no-print fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div
          role="dialog"
          aria-label={t.voiceDrawerTitle}
          className="ambient-elevation max-h-[80vh] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#182218]">
                {t.voiceDrawerTitle}
              </h2>
              <p className="mt-0.5 text-xs leading-[18px] text-[#444842]">
                {t.voiceDrawerSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close voice assistant panel"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DDD1B8] bg-[#EADFC9] text-[#182218] hover:bg-[#E4D9C3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Ask by typing or speaking */}
          <form onSubmit={handleFormSubmit} className="mt-4 flex items-center gap-2">
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'अपना प्रश्न लिखें या बोलें...'
                  : language === 'mr'
                  ? 'तुमचा प्रश्न लिहा किंवा बोला...'
                  : 'Ask about any scheme or document...'
              }
              className="debossed-well min-h-[46px] flex-1 rounded-full px-4 text-sm text-[#201B0E] placeholder:text-[#747872] focus:border-[#2E4732] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !questionInput.trim()}
              aria-label="Send question"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#182218] text-[#F7F3EA] disabled:opacity-45 hover:bg-[#2E4732] cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>

          {/* Voice Microphone & Waveform Row */}
          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#DDD1B8] bg-[#FFF8F0] p-3">
            <button
              type="button"
              onClick={handleVoiceAsk}
              disabled={isProcessing}
              aria-pressed={isListening}
              className={`inline-flex min-h-[42px] disabled:cursor-wait disabled:opacity-70 items-center gap-2 rounded-full px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isListening
                  ? 'bg-[#3C6E47] text-[#F7F3EA]'
                  : 'bg-[#2E4732] text-[#F7F3EA] hover:bg-[#182218]'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>…</span>
                </>
              ) : isListening ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span>{t.voiceListening}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span>{t.speakPrompt}</span>
                </>
              )}
            </button>

            <AudioWaveform active={isActive} bars={9} size="md" />
          </div>

          {(isListening ? interimTranscript : transcript) && (
            <p
              aria-live="polite"
              className={`mt-2 text-xs font-medium text-[#285238] ${isListening ? 'italic' : ''}`}
            >
              “{isListening ? interimTranscript : transcript}”
            </p>
          )}
          {voiceNote && (
            <p className="mt-2 text-xs font-medium text-[#B86221]">
              {voiceNote}
            </p>
          )}

          {errorMsg && (
            <div className="mt-3 rounded-2xl border border-[#B86221] bg-[#FFF8F0] p-3 text-xs leading-[18px] text-[#B86221]">
              {errorMsg}
            </div>
          )}

          {/* Assistant Response Panel */}
          {reply && (
            <div className="mt-3.5 rounded-2xl border border-[#DDD1B8] bg-[#FFF8F0] p-4">
              <p className="text-sm leading-[22px] text-[#201B0E]">
                {reply.answer}
              </p>

              {reply.suggestedAction && (
                <p className="mt-2 text-xs font-semibold text-[#285238]">
                  {reply.suggestedAction}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ListenButton
                  isPlaying={activeAudioId === 'assistant-reply'}
                  onToggle={() => onToggleAudio('assistant-reply', reply.answer)}
                  listenLabel={t.listenBtn}
                  stopLabel={t.stopBtn}
                />
              </div>

              {matchedSchemes.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-[#DDD1B8] pt-3">
                  {matchedSchemes.map((scheme) => (
                    <button
                      key={scheme.id}
                      type="button"
                      onClick={() => {
                        onOpenScheme(scheme.id);
                        setOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#DDD1B8] bg-[#F7F3EA] px-3 py-2 text-left text-xs font-semibold text-[#182218] hover:border-[#2E4732] cursor-pointer"
                    >
                      <span className="truncate">
                        {language === 'hi'
                          ? scheme.titleHindi
                          : language === 'mr'
                          ? scheme.titleMarathi
                          : scheme.titleEnglish}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {isPlayingAudio && (
            <button
              type="button"
              onClick={onStopAudio}
              className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full border border-[#DDD1B8] bg-[#EADFC9] text-xs font-semibold text-[#182218] hover:bg-[#E4D9C3] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>{t.stopBtn}</span>
            </button>
          )}

          {/* Quick Demo Questions */}
          <div className="mt-4 border-t border-[#DDD1B8] pt-3.5">
            <p className="text-xs font-semibold text-[#444842]">
              {t.quickQueriesLabel}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLE_QUESTIONS[language].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={loading}
                  onClick={() => void submitQuestion(item.question)}
                  className="rounded-full border border-[#DDD1B8] bg-[#EADFC9] px-3 py-1.5 text-xs font-semibold text-[#182218] transition-colors hover:bg-[#DAE6D6] cursor-pointer disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact 64px Circular Voice-First Trigger */}
      <div className="relative">
        {isActive && (
          <span
            aria-hidden="true"
            className="voice-pulse-ring pointer-events-none absolute inset-0 rounded-full bg-[#3C6E47]"
          />
        )}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={t.voiceDrawerTitle}
          aria-expanded={open}
          className="ambient-elevation relative flex h-16 w-16 items-center justify-center rounded-full bg-[#2E4732] text-[#F7F3EA] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#182218] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182218]"
        >
          <Mic className="h-7 w-7" />
        </button>
      </div>
    </div>
  );
}
