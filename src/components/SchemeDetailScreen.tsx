import {
  ArrowLeft,
  Check,
  Download,
  Info,
  Printer,
  Volume2,
  Square,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LanguageCode, WELFARE_SCHEMES, WelfareScheme } from '../data/schemes';
import { UI_TEXT } from '../data/translations';
import { AudioWaveform } from './AudioWaveform';
import { StatusIndicator } from './StatusIndicator';
import { TrustSeal } from './TrustSeal';

interface SchemeDetailScreenProps {
  language: LanguageCode;
  selectedSchemeId: string;
  onSelectScheme: (id: string) => void;
  onBackToSchemes: () => void;
  activeAudioId: string | null;
  onToggleAudio: (id: string, text: string) => void;
}

const STORAGE_KEY = 'gramsetu_checked_docs_v1';

export function SchemeDetailScreen({
  language,
  selectedSchemeId,
  onSelectScheme,
  onBackToSchemes,
  activeAudioId,
  onToggleAudio,
}: SchemeDetailScreenProps) {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [selectedSchemeId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // ignore storage quota errors
    }
  }, [checkedDocs]);

  const t = UI_TEXT[language];
  const scheme: WelfareScheme =
    WELFARE_SCHEMES.find((s) => s.id === selectedSchemeId) || WELFARE_SCHEMES[0];

  const isAudioPlaying = activeAudioId === `detail-${scheme.id}`;

  const toggleDoc = (docId: string) => {
    const key = `${scheme.id}:${docId}`;
    setCheckedDocs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const readyCount = scheme.documents.filter(
    (d) => checkedDocs[`${scheme.id}:${d.id}`]
  ).length;

  const handleDownloadGuide = () => {
    const lines = [
      `SCHEME SAATHI — DOCUMENT & ELIGIBILITY GUIDE`,
      `Scheme: ${scheme.titleEnglish} (${scheme.titleLocal})`,
      `Code: ${scheme.code}`,
      `Department: ${scheme.department[language]}`,
      `Benefit: ${scheme.benefitDisplay[language]} — ${scheme.disbursementCadence[language]}`,
      ``,
      `ELIGIBILITY CRITERIA:`,
      ...scheme.criteria.map(
        (c, idx) => `${idx + 1}. ${c.label[language]} — ${c.explanation[language]}`
      ),
      ``,
      `REQUIRED DOCUMENTS (${readyCount}/${scheme.documents.length} marked ready):`,
      ...scheme.documents.map((d) => {
        const mark = checkedDocs[`${scheme.id}:${d.id}`] ? '[READY]' : '[NEEDED]';
        return `${mark} ${d.label[language]}\n   Local Help: ${d.whereToGet[language]}`;
      }),
      ``,
      `Official source: ${scheme.officialUrl}`,
      `Unofficial guide. Rules change, so confirm on the official website before applying.`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${scheme.id}-checklist.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const primaryTitle =
    language === 'hi'
      ? scheme.titleHindi
      : language === 'mr'
      ? scheme.titleMarathi
      : scheme.titleLocal;

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      {/* Top Return & Scheme Switcher Strip */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSchemes}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DDD1B8] bg-[#F7F3EA] px-4 text-sm font-semibold text-[#182218] hover:bg-[#EADFC9] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.navSchemes}</span>
        </button>

        <div
          aria-label="Switch scheme document checklist"
          className="flex flex-wrap items-center gap-2"
        >
          {WELFARE_SCHEMES.map((item) => {
            const active = item.id === scheme.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScheme(item.id)}
                className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#182218] text-[#F7F3EA]'
                    : 'border border-[#DDD1B8] bg-[#F7F3EA] text-[#444842] hover:bg-[#EADFC9]'
                }`}
              >
                {item.titleEnglish.split(' ').slice(0, 2).join(' ')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Scheme Explainer Header Card */}
      <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-9">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className={scheme.imageUrl ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <TrustSeal label={scheme.sealAuthority[language]} compact />
                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#2E4732] px-3 text-xs font-semibold text-[#2E4732] hover:bg-[#DAE6D6]"
                >
                  {language === 'hi'
                    ? 'आधिकारिक वेबसाइट ↗'
                    : language === 'mr'
                    ? 'अधिकृत वेबसाइट ↗'
                    : 'Official website ↗'}
                </a>
              </div>
              <StatusIndicator
                status={scheme.defaultStatus}
                label={t.statusLabels[scheme.defaultStatus]}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-[#444842]">
              <span>{scheme.department[language]}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{scheme.code}</span>
            </div>

            <h1 className="mt-2 font-serif text-[28px] leading-[36px] font-semibold text-[#182218] sm:text-[36px] sm:leading-[44px]">
              {primaryTitle}
            </h1>
            <p className="mt-1 text-base font-medium text-[#444842]">
              {scheme.titleEnglish}
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-y border-[#DDD1B8] py-4">
              <span className="font-serif text-3xl font-semibold text-[#285238] tabular-nums">
                {scheme.benefitDisplay[language]}
              </span>
              <span className="text-base text-[#444842]">
                {scheme.disbursementCadence[language]}
              </span>
            </div>

            <p className="mt-5 max-w-2xl text-[17px] leading-[27px] text-[#201B0E]">
              {scheme.summary[language]}
            </p>
          </div>

          {scheme.imageUrl && (
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-[1.5rem] border border-[#DDD1B8] bg-[#EADFC9] aspect-[4/3]">
                {!imgError ? (
                  <img
                    src={scheme.imageUrl}
                    alt={scheme.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-6 text-center font-serif text-sm text-[#444842]">
                    {scheme.titleEnglish}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Integrated Audio Breakdown Panel with Animated Waveform */}
        <div className="no-print mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-[#DDD1B8] bg-[#EADFC9]/60 p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                onToggleAudio(`detail-${scheme.id}`, scheme.audioScript[language])
              }
              aria-pressed={isAudioPlaying}
              className={`inline-flex min-h-[52px] items-center gap-2.5 rounded-full px-6 text-base font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isAudioPlaying
                  ? 'bg-[#2E4732] text-[#F7F3EA]'
                  : 'bg-[#182218] text-[#F7F3EA] hover:bg-[#2E4732]'
              }`}
            >
              {isAudioPlaying ? (
                <>
                  <Square className="h-4 w-4 fill-current" />
                  <span>{t.stopBtn}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5" />
                  <span>{t.listenBtn}</span>
                </>
              )}
            </button>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#182218]">
                {language === 'hi'
                  ? 'सरल ऑडियो विवरण सुनें'
                  : language === 'mr'
                  ? 'सोप्या भाषेत ऑडिओ माहिती ऐका'
                  : 'Plain-Spoken Audio Breakdown'}
              </p>
              <p className="text-xs text-[#444842]">
                {isAudioPlaying
                  ? language === 'hi'
                    ? 'ऑडियो चल रहा है...'
                    : language === 'mr'
                    ? 'ऑडिओ सुरू आहे...'
                    : 'Reading scheme rules aloud...'
                  : language === 'hi'
                  ? 'पात्रता व लाभ की पूरी जानकारी सुनें'
                  : language === 'mr'
                  ? 'पात्रता आणि लाभाची संपूर्ण माहिती ऐका'
                  : 'Tap to hear eligibility and payout schedule'}
              </p>
            </div>
          </div>

          <div className="debossed-well flex items-center justify-center rounded-full px-5 py-2.5">
            <AudioWaveform active={isAudioPlaying} bars={12} size="md" />
          </div>
        </div>
      </div>

      {/* Criteria + Interactive Document Checklist Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Eligibility Criteria Breakdown (5 cols) */}
        <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-7 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-[#182218]">
            {language === 'hi'
              ? 'पात्रता की मुख्य शर्तें'
              : language === 'mr'
              ? 'मुख्य पात्रता निकष'
              : 'Explainable Criteria'}
          </h2>
          <ul className="mt-5 divide-y divide-[#DDD1B8]">
            {scheme.criteria.map((item, idx) => (
              <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                <p className="font-serif text-lg font-semibold text-[#182218]">
                  <span className="mr-2 text-sm text-[#444842] tabular-nums">
                    0{idx + 1}.
                  </span>
                  {item.label[language]}
                </p>
                <p className="mt-1.5 text-[15px] leading-[23px] text-[#444842]">
                  {item.explanation[language]}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Document Checklist (7 cols) */}
        <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD1B8] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#182218]">
                {t.documentsTitle}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#285238] tabular-nums">
                {readyCount} / {scheme.documents.length} {t.documentsReady}
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadGuide}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#DDD1B8] bg-[#EADFC9] px-4 text-xs font-semibold text-[#182218] hover:bg-[#E4D9C3] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{t.downloadChecklist}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#182218] px-4 text-xs font-semibold text-[#F7F3EA] hover:bg-[#2E4732] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>{t.printSummary}</span>
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {scheme.documents.map((doc) => {
              const isChecked = Boolean(checkedDocs[`${scheme.id}:${doc.id}`]);
              return (
                <div
                  key={doc.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isChecked
                      ? 'border-[#285238]/40 bg-[#DAE6D6]/40'
                      : 'border-[#DDD1B8] bg-[#FFF8F0]'
                  }`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => toggleDoc(doc.id)}
                    className="flex w-full items-start gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732]"
                  >
                    {/* Minimum 28px organic square checkbox */}
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                        isChecked
                          ? 'border-[#285238] bg-[#285238] text-[#F7F3EA]'
                          : 'border-[#747872] bg-[#F7F3EA]'
                      }`}
                    >
                      {isChecked && <Check className="h-4 w-4 stroke-[3]" />}
                    </span>
                    <div className="flex-1">
                      <span
                        className={`block text-[17px] font-semibold ${
                          isChecked
                            ? 'text-[#285238] line-through decoration-[#285238]/50'
                            : 'text-[#182218]'
                        }`}
                      >
                        {doc.label[language]}
                      </span>
                      <span className="mt-1.5 flex items-start gap-1.5 text-sm leading-[21px] text-[#B86221]">
                        <Info className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          <strong className="font-semibold">
                            {t.whereToObtain}:
                          </strong>{' '}
                          {doc.whereToGet[language]}
                        </span>
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
