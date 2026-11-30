import {
  Accessibility,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  LanguageCode,
  SAMPLE_APPLICATIONS,
  SEVA_CENTERS,
  SevaCenter,
  TrackedApplication,
} from '../data/schemes';
import { UI_TEXT } from '../data/translations';
import { ListenButton } from './ListenButton';
import { StatusIndicator } from './StatusIndicator';

interface HelpCentersScreenProps {
  language: LanguageCode;
  activeAudioId: string | null;
  onToggleAudio: (id: string, text: string) => void;
}

export function HelpCentersScreen({
  language,
  activeAudioId,
  onToggleAudio,
}: HelpCentersScreenProps) {
  const [refInput, setRefInput] = useState('MH-2026-8419');
  const [trackedApp, setTrackedApp] = useState<TrackedApplication | null>(
    SAMPLE_APPLICATIONS[0]
  );
  const [notFoundId, setNotFoundId] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [centers, setCenters] = useState<SevaCenter[]>(SEVA_CENTERS);

  const t = UI_TEXT[language];
  const districts = ['all', 'Pune', 'Nashik', 'Wardha'];

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/centers?district=${encodeURIComponent(selectedDistrict)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { centers?: SevaCenter[] } | null) => {
        if (!cancelled && data?.centers) {
          setCenters(data.centers);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCenters(
            SEVA_CENTERS.filter(
              (c) => selectedDistrict === 'all' || c.district === selectedDistrict
            )
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDistrict]);

  const handleLookup = async (idToSearch?: string) => {
    const query = (idToSearch ?? refInput).trim().toUpperCase();
    if (!query) return;
    setRefInput(query);

    try {
      const res = await fetch(`/api/applications/${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = (await res.json()) as { application?: TrackedApplication };
        if (data.application) {
          setTrackedApp(data.application);
          setNotFoundId(null);
          return;
        }
      }
      setTrackedApp(null);
      setNotFoundId(query);
    } catch {
      const found = SAMPLE_APPLICATIONS.find((a) => a.refId === query);
      if (found) {
        setTrackedApp(found);
        setNotFoundId(null);
      } else {
        setTrackedApp(null);
        setNotFoundId(query);
      }
    }
  };

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <p className="mb-6 rounded-2xl border border-[#B86221] bg-[#FFF8F0] px-4 py-3 text-sm text-[#B86221]">
        {language === 'hi'
          ? 'डेमो डेटा: यहाँ दिए गए सेवा केंद्र और आवेदन संदर्भ नंबर उदाहरण मात्र हैं। असली स्थिति के लिए आधिकारिक पोर्टल देखें।'
          : language === 'mr'
          ? 'डेमो डेटा: येथील सेवा केंद्रे व अर्ज संदर्भ क्रमांक फक्त उदाहरणादाखल आहेत. खरी स्थिती पाहण्यासाठी अधिकृत पोर्टल वापरा.'
          : 'Demo data: the centers and application reference IDs shown here are examples only. Use the official portal for real status and locations.'}
      </p>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Application Status Tracker (5 cols) */}
        <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-7 lg:col-span-5">
          <h1 className="font-serif text-2xl font-semibold text-[#182218]">
            {t.trackerTitle}
          </h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLookup();
            }}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder={t.trackerPlaceholder}
              aria-label={t.trackerPlaceholder}
              className="debossed-well min-h-[48px] flex-1 rounded-full px-4 text-sm font-medium text-[#201B0E] placeholder:text-[#747872] focus:border-[#2E4732] focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#182218] px-5 text-sm font-semibold text-[#F7F3EA] whitespace-nowrap shrink-0 hover:bg-[#2E4732] cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>{t.trackBtn}</span>
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#444842]">
              {t.sampleIdsLabel}
            </span>
            {SAMPLE_APPLICATIONS.map((app) => (
              <button
                key={app.refId}
                type="button"
                onClick={() => void handleLookup(app.refId)}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  trackedApp?.refId === app.refId
                    ? 'bg-[#2E4732] text-[#F7F3EA]'
                    : 'bg-[#EADFC9] text-[#182218] hover:bg-[#E4D9C3]'
                }`}
              >
                {app.refId}
              </button>
            ))}
          </div>

          {notFoundId && (
            <div className="mt-6 rounded-2xl border border-[#B86221] bg-[#FFF8F0] p-4 text-sm text-[#B86221]">
              {language === 'hi'
                ? `आवेदन संख्या ${notFoundId} नहीं मिली। कृपया ऊपर दिए उदाहरण नंबर चुनें।`
                : language === 'mr'
                ? `अर्ज क्रमांक ${notFoundId} आढळला नाही. कृपया वरील नमुना क्रमांक तपासा.`
                : `No record found for ${notFoundId}. Try one of the sample reference IDs above.`}
            </div>
          )}

          {trackedApp && (
            <div className="mt-6 border-t border-[#DDD1B8] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-medium text-[#444842] tabular-nums">
                    {trackedApp.refId} · {trackedApp.submittedDate}
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#182218]">
                    {trackedApp.applicantName}
                  </h2>
                  <p className="text-sm text-[#444842]">
                    {trackedApp.schemeTitle[language]}
                  </p>
                </div>
                <StatusIndicator
                  status={trackedApp.status}
                  label={t.statusLabels[trackedApp.status]}
                />
              </div>

              <div className="mt-4">
                <ListenButton
                  isPlaying={activeAudioId === `track-${trackedApp.refId}`}
                  onToggle={() =>
                    onToggleAudio(
                      `track-${trackedApp.refId}`,
                      trackedApp.audioSummary[language]
                    )
                  }
                  listenLabel={t.listenBtn}
                  stopLabel={t.stopBtn}
                />
              </div>

              <ol className="mt-5 space-y-4">
                {trackedApp.stages.map((stage, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                        stage.completed
                          ? 'bg-[#285238] text-[#F7F3EA]'
                          : stage.current
                          ? 'bg-[#B86221] text-[#F7F3EA]'
                          : 'bg-[#EADFC9] text-[#444842]'
                      }`}
                    >
                      {stage.completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#182218]">
                        {stage.label[language]}
                      </p>
                      <p className="mt-0.5 text-xs leading-[18px] text-[#444842]">
                        {stage.detail[language]}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Local Gram Seva & Facilitation Centers (7 cols) */}
        <div className="rounded-[2rem] border border-[#DDD1B8] bg-[#F7F3EA] p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD1B8] pb-4">
            <h2 className="font-serif text-2xl font-semibold text-[#182218]">
              {t.centersTitle}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5">
              {districts.map((dist) => {
                const active = selectedDistrict === dist;
                return (
                  <button
                    key={dist}
                    type="button"
                    onClick={() => setSelectedDistrict(dist)}
                    className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#182218] text-[#F7F3EA]'
                        : 'bg-[#EADFC9] text-[#201B0E] hover:bg-[#E4D9C3]'
                    }`}
                  >
                    {dist === 'all' ? t.allDistricts : dist}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 divide-y divide-[#DDD1B8]">
            {centers.map((center) => (
              <div key={center.id} className="py-5 first:pt-1 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#444842]">
                      <span>{center.district}</span>
                      <span aria-hidden="true">·</span>
                      <span>{center.languages}</span>
                    </div>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-[#182218]">
                      {center.name[language]}
                    </h3>
                  </div>

                  {center.accessible && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#285238]">
                      <Accessibility className="h-4 w-4" />
                      <span>
                        {language === 'hi'
                          ? 'वरिष्ठ प्राथमिकता डेस्क'
                          : language === 'mr'
                          ? 'ज्येष्ठ नागरिक प्राधान्य'
                          : 'Senior & Ramp Access'}
                      </span>
                    </span>
                  )}
                </div>

                <p className="mt-2 flex items-start gap-2 text-sm text-[#201B0E]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2E4732]" />
                  <span>{center.address[language]}</span>
                </p>

                <p className="mt-1.5 flex items-center gap-2 text-sm text-[#444842]">
                  <Clock className="h-4 w-4 shrink-0 text-[#444842]" />
                  <span className="tabular-nums">{center.hours}</span>
                </p>

                <p className="mt-2 text-sm text-[#444842]">
                  <strong className="font-semibold text-[#182218]">
                    {language === 'hi'
                      ? 'उपलब्ध सेवाएं:'
                      : language === 'mr'
                      ? 'उपलब्ध सेवा:'
                      : 'Services:'}
                  </strong>{' '}
                  {center.services[language]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
