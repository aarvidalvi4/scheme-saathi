import { searchSchemes } from '../data/searchSchemes';
import {
  ArrowRight,
  Mic,
  MicOff,
  Phone,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  HERO_IMAGE,
  LanguageCode,
  SchemeCategory,
  WelfareScheme,
} from '../data/schemes';
import { UI_TEXT } from '../data/translations';
import { AudioWaveform } from './AudioWaveform';
import { ListenButton } from './ListenButton';
import { StatusIndicator } from './StatusIndicator';
import { TrustSeal } from './TrustSeal';

interface SchemesHomeScreenProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  schemes: WelfareScheme[];
  selectedCategory: SchemeCategory;
  onSelectCategory: (cat: SchemeCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenScheme: (schemeId: string) => void;
  onStartEligibility: () => void;
  activeAudioId: string | null;
  onToggleAudio: (id: string, text: string) => void;
  isListening: boolean;
  onStartVoiceSearch: () => void;
  voiceNote: string | null;
}

const CATEGORIES: SchemeCategory[] = [
  'all',
  'farmers',
  'housing',
  'women',
  'seniors',
];

export function SchemesHomeScreen({
  language,
  onLanguageChange,
  schemes,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenScheme,
  onStartEligibility,
  activeAudioId,
  onToggleAudio,
  isListening,
  onStartVoiceSearch,
  voiceNote,
}: SchemesHomeScreenProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const t = UI_TEXT[language];

  const getPrimaryTitle = (scheme: WelfareScheme) => {
    if (language === 'hi') return scheme.titleHindi;
    if (language === 'mr') return scheme.titleMarathi;
    return scheme.titleLocal;
  };

  const getSecondaryTitle = (scheme: WelfareScheme) => {
    if (language === 'en') return scheme.titleEnglish;
    return scheme.titleEnglish;
  };

  const filteredSchemes = searchSchemes(
    schemes.filter(
      (scheme) => selectedCategory === 'all' || scheme.category === selectedCategory
    ),
    searchQuery
  );

  return (
    <div className="pb-20">
      {/* Operational Utility & Vernacular Language Ribbon */}
      <section
        aria-label="Language and citizen helpline bar"
        className="border-b border-[#DDD1B8] bg-[#EADFC9]/55"
      >
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#444842]">
            <span className="inline-flex items-center gap-2 font-medium text-[#182218]">
              <Phone className="h-4 w-4 text-[#2E4732]" />
              <span className="tabular-nums">{t.helpline}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#747872]">
              ·
            </span>
            <span className="hidden sm:inline text-[#444842]">{t.audioReady}</span>
          </div>

          <div
            role="group"
            aria-label="Select display and audio language"
            className="inline-flex items-center gap-1 rounded-full border border-[#DDD1B8] bg-[#F7F3EA] p-1"
          >
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी' },
                { code: 'mr', label: 'मराठी' },
              ] as const
            ).map((langOpt) => {
              const active = language === langOpt.code;
              return (
                <button
                  key={langOpt.code}
                  type="button"
                  onClick={() => onLanguageChange(langOpt.code)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-full px-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#2E4732] text-[#F7F3EA]'
                      : 'text-[#444842] hover:text-[#182218]'
                  }`}
                >
                  {langOpt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Hero Section */}
      <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-10 sm:px-6 lg:px-10 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-9 lg:col-span-7">
            <div className="space-y-5">
              <TrustSeal label={t.heroSeal} />

              <h1 className="font-serif text-[30px] leading-[38px] font-semibold tracking-tight text-[#182218] sm:text-[40px] sm:leading-[48px] [text-wrap:balance]">
                {t.heroTitle}
              </h1>

              <p className="max-w-2xl text-[17px] leading-[27px] text-[#444842] sm:text-[18px] sm:leading-[29px]">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStartEligibility}
                className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#182218] px-7 py-3.5 text-base font-semibold text-[#F7F3EA] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2E4732] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732]"
              >
                <Sparkles className="h-5 w-5 shrink-0" />
                <span>{t.heroCta}</span>
              </button>

              <ListenButton
                isPlaying={activeAudioId === 'hero-overview'}
                onToggle={() => onToggleAudio('hero-overview', t.heroListenScript)}
                listenLabel={t.heroListen}
                stopLabel={t.stopBtn}
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-[2rem] border border-[#DDD1B8] bg-[#EADFC9]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Sunlit rural Indian village courtyard and terraced farmland"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#EADFC9] to-[#DAE6D6] p-8 text-center">
                  <span className="font-serif text-xl font-semibold text-[#182218]">
                    {t.brand}
                  </span>
                  <span className="mt-2 text-sm text-[#444842]">
                    {t.heroSeal}
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#182218]/80 via-[#182218]/30 to-transparent p-5">
                <p className="font-serif text-sm font-medium text-[#F7F3EA]">
                  {language === 'hi'
                    ? 'ग्राम पंचायत एवं सेवा केंद्रों से मदद पाने के लिए योजना की जानकारी'
                    : language === 'mr'
                    ? 'ग्रामपंचायत व सेवा केंद्रांकडून मदत घेण्यासाठी योजनांची माहिती'
                    : 'Scheme information to take to your local Gram Panchayat & Seva Kendra'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search, Voice Trigger, & Category Filter Bar */}
      <section
        aria-label="Filter and search welfare schemes"
        className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10"
      >
        <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-4 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#444842]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="debossed-well min-h-[52px] w-full rounded-full py-3 pr-11 pl-12 text-base text-[#201B0E] placeholder:text-[#747872] focus:border-[#2E4732] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-full p-1.5 text-[#444842] hover:bg-[#DDD1B8]/60 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onStartVoiceSearch}
              aria-pressed={isListening}
              className={`inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-6 py-3 text-base font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732] ${
                isListening
                  ? 'bg-[#3C6E47] text-[#F7F3EA]'
                  : 'bg-[#2E4732] text-[#F7F3EA] hover:bg-[#182218]'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-5 w-5 shrink-0" />
                  <span>{t.voiceListening}</span>
                  <AudioWaveform active={true} bars={5} size="sm" />
                </>
              ) : (
                <>
                  <Mic className="h-5 w-5 shrink-0" />
                  <span>{t.voiceSearchBtn}</span>
                </>
              )}
            </button>
          </div>

          {voiceNote && (
            <p className="mt-3 text-sm font-medium text-[#B86221]">{voiceNote}</p>
          )}

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Scheme categories"
            className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DDD1B8]/70 pt-4"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(cat)}
                  className={`min-h-[42px] rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#182218] text-[#F7F3EA]'
                      : 'bg-[#EADFC9] text-[#201B0E] hover:bg-[#E4D9C3]'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Entitlement Scheme Grid */}
      <section
        aria-label="Available welfare schemes"
        className="mx-auto mt-8 max-w-[1180px] px-4 sm:px-6 lg:px-10"
      >
        {filteredSchemes.length === 0 ? (
          <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-10 text-center">
            <p className="font-serif text-xl font-semibold text-[#182218]">
              {t.noResults}
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('all');
              }}
              className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#182218] px-6 text-sm font-semibold text-[#F7F3EA] cursor-pointer hover:bg-[#2E4732]"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredSchemes.map((scheme) => {
              const isAudioPlaying = activeAudioId === `scheme-${scheme.id}`;
              return (
                <article
                  key={scheme.id}
                  className="flex flex-col justify-between rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 transition-colors duration-150 hover:border-[#768652]"
                >
                  <div>
                    {/* Quiet unboxed metadata line with typographic separator */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#444842]">
                        <span>{scheme.department[language]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{scheme.code}</span>
                      </div>
                      <StatusIndicator
                        status={scheme.defaultStatus}
                        label={t.statusLabels[scheme.defaultStatus]}
                      />
                    </div>

                    {/* Dual-script title */}
                    <h2 className="mt-4 font-serif text-[22px] leading-[30px] font-semibold text-[#182218]">
                      {getPrimaryTitle(scheme)}
                    </h2>
                    <p className="mt-0.5 text-sm font-medium text-[#444842]">
                      {getSecondaryTitle(scheme)}
                    </p>

                    {/* Allocation display */}
                    <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-[#DDD1B8]/80 py-3">
                      <span className="font-serif text-2xl font-semibold text-[#285238] tabular-nums">
                        {scheme.benefitDisplay[language]}
                      </span>
                      <span className="text-sm text-[#444842]">
                        {scheme.disbursementCadence[language]}
                      </span>
                    </div>

                    <p className="mt-4 text-[16px] leading-[25px] text-[#201B0E]">
                      {scheme.summary[language]}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                    <ListenButton
                      isPlaying={isAudioPlaying}
                      onToggle={() =>
                        onToggleAudio(
                          `scheme-${scheme.id}`,
                          scheme.audioScript[language]
                        )
                      }
                      listenLabel={t.listenBtn}
                      stopLabel={t.stopBtn}
                    />

                    <button
                      type="button"
                      onClick={() => onOpenScheme(scheme.id)}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#182218] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2E4732] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732]"
                    >
                      <span>{t.viewDetailsBtn}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
