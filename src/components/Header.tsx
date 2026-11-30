import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { LanguageCode } from '../data/schemes';
import { UI_TEXT } from '../data/translations';

export type ScreenId = 'schemes' | 'eligibility' | 'documents' | 'centers';

interface HeaderProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  language: LanguageCode;
}

export function Header({ activeScreen, onNavigate, language }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = UI_TEXT[language];

  const navItems: { id: ScreenId; label: string }[] = [
    { id: 'schemes', label: t.navSchemes },
    { id: 'eligibility', label: t.navEligibility },
    { id: 'documents', label: t.navDocuments },
    { id: 'centers', label: t.navCenters },
  ];

  const handleNav = (id: ScreenId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD1B8] bg-[#FFF8F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('schemes')}
          className="font-serif text-2xl font-semibold tracking-tight text-[#182218] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E4732] cursor-pointer"
        >
          {t.brand}
        </button>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1.5 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E4732] ${
                  isActive
                    ? 'text-[#182218] font-semibold'
                    : 'text-[#444842] hover:text-[#182218]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#2E4732]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('eligibility')}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#182218] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#2E4732] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E4732]"
          >
            {t.navAction}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DDD1B8] bg-[#F7F3EA] text-[#182218] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#DDD1B8] bg-[#F7F3EA] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-left text-base font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EADFC9] text-[#182218] font-semibold'
                      : 'text-[#444842] hover:bg-[#EADFC9]/60'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('eligibility')}
              className="mt-2 flex min-h-[52px] items-center justify-center rounded-full bg-[#182218] px-6 text-base font-semibold text-[#F7F3EA] cursor-pointer"
            >
              {t.navAction}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
