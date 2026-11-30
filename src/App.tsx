import { useState } from 'react';
import { EligibilityCheckerScreen } from './components/EligibilityCheckerScreen';
import { FloatingVoiceTrigger } from './components/FloatingVoiceTrigger';
import { Header, ScreenId } from './components/Header';
import { HelpCentersScreen } from './components/HelpCentersScreen';
import { SchemeDetailScreen } from './components/SchemeDetailScreen';
import { SchemesHomeScreen } from './components/SchemesHomeScreen';
import {
  LanguageCode,
  SchemeCategory,
  WELFARE_SCHEMES,
} from './data/schemes';
import { useSpeechAudio } from './hooks/useSpeechAudio';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('schemes');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [selectedCategory, setSelectedCategory] =
    useState<SchemeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(
    WELFARE_SCHEMES[0].id
  );

  const {
    activeAudioId,
    isListening,
    voiceState,
    interimTranscript,
    transcript,
    voiceNote,
    speak,
    stopSpeaking,
    startVoiceCapture,
  } = useSpeechAudio(language);

  const navigateTo = (screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenScheme = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    navigateTo('documents');
  };

  const handleApplyVoiceQuery = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory('all');
    navigateTo('schemes');
  };

  const handleStartVoiceSearch = () => {
    startVoiceCapture((spokenText) => {
      handleApplyVoiceQuery(spokenText);
    });
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    stopSpeaking();
    setLanguage(newLang);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8F0] text-[#201B0E]">
      <Header
        activeScreen={activeScreen}
        onNavigate={navigateTo}
        language={language}
      />

      <main className="flex-1">
        {activeScreen === 'schemes' && (
          <SchemesHomeScreen
            language={language}
            onLanguageChange={handleLanguageChange}
            schemes={WELFARE_SCHEMES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenScheme={handleOpenScheme}
            onStartEligibility={() => navigateTo('eligibility')}
            activeAudioId={activeAudioId}
            onToggleAudio={(id, text) => speak(id, text)}
            isListening={isListening}
            onStartVoiceSearch={handleStartVoiceSearch}
            voiceNote={voiceNote}
          />
        )}

        {activeScreen === 'eligibility' && (
          <EligibilityCheckerScreen
            language={language}
            activeAudioId={activeAudioId}
            onToggleAudio={(id, text) => speak(id, text)}
            onSelectScheme={handleOpenScheme}
            onStartVoiceCapture={startVoiceCapture}
            voiceState={voiceState}
            interimTranscript={interimTranscript}
            voiceNote={voiceNote}
          />
        )}

        {activeScreen === 'documents' && (
          <SchemeDetailScreen
            language={language}
            selectedSchemeId={selectedSchemeId}
            onSelectScheme={setSelectedSchemeId}
            onBackToSchemes={() => navigateTo('schemes')}
            activeAudioId={activeAudioId}
            onToggleAudio={(id, text) => speak(id, text)}
          />
        )}

        {activeScreen === 'centers' && (
          <HelpCentersScreen
            language={language}
            activeAudioId={activeAudioId}
            onToggleAudio={(id, text) => speak(id, text)}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DDD1B8] bg-[#EADFC9]/55">
        <p className="mx-auto max-w-[1180px] px-4 pt-5 text-xs leading-[18px] text-[#444842] sm:px-6 lg:px-10">
          {language === 'hi'
            ? 'स्कीम साथी एक स्वतंत्र, गैर-सरकारी मार्गदर्शक है और किसी सरकारी विभाग से संबद्ध नहीं है। पात्रता केवल अनुमान है और नियम बदलते रहते हैं। आवेदन से पहले आधिकारिक वेबसाइट या अपने सेवा केंद्र पर पुष्टि करें।'
            : language === 'mr'
            ? 'स्कीम साथी हा स्वतंत्र, बिगरसरकारी मार्गदर्शक असून कोणत्याही सरकारी विभागाशी संलग्न नाही. पात्रता हा फक्त अंदाज आहे आणि नियम बदलत असतात. अर्ज करण्यापूर्वी अधिकृत वेबसाइट किंवा तुमच्या सेवा केंद्रावर खात्री करा.'
            : 'Scheme Saathi is an independent, unofficial guide and is not affiliated with any government body. Eligibility shown is an estimate and rules change. Confirm on the official website or at your Seva Kendra before applying.'}
        </p>
        <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-4 px-4 py-7 text-sm text-[#444842] sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-base font-semibold text-[#182218]">
              Scheme Saathi
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {language === 'hi'
                ? 'नागरिक कल्याण एवं पात्रता मार्गदर्शक'
                : language === 'mr'
                ? 'नागरी कल्याण व पात्रता मार्गदर्शक'
                : 'Citizen Public Welfare & Entitlement Guide'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('schemes')}
              className="hover:text-[#182218] hover:underline cursor-pointer"
            >
              {language === 'hi'
                ? 'योजनाएं'
                : language === 'mr'
                ? 'योजना'
                : 'Schemes'}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('eligibility')}
              className="hover:text-[#182218] hover:underline cursor-pointer"
            >
              {language === 'hi'
                ? 'पात्रता जांच'
                : language === 'mr'
                ? 'पात्रता तपासणी'
                : 'Eligibility'}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('centers')}
              className="hover:text-[#182218] hover:underline cursor-pointer"
            >
              {language === 'hi'
                ? 'सहायता केंद्र'
                : language === 'mr'
                ? 'मदत केंद्रे'
                : 'Help Centers'}
            </button>
          </div>
        </div>
      </footer>

      <FloatingVoiceTrigger
        language={language}
        isListening={isListening}
        voiceState={voiceState}
        interimTranscript={interimTranscript}
        isPlayingAudio={activeAudioId !== null}
        activeAudioId={activeAudioId}
        transcript={transcript}
        voiceNote={voiceNote}
        onStartVoiceCapture={(cb) =>
          startVoiceCapture((spokenText) => {
            if (cb) {
              cb(spokenText);
            } else {
              handleApplyVoiceQuery(spokenText);
            }
          })
        }
        onToggleAudio={(id, text) => speak(id, text)}
        onStopAudio={stopSpeaking}
        onOpenScheme={handleOpenScheme}
      />
    </div>
  );
}
