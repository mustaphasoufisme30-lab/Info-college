import { Lock, LogOut, ShieldCheck } from 'lucide-react';
import type { ActiveTab, Student } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TopNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  student?: Student | null;
  onLogoutStudent?: () => void;
  isProfMode: boolean;
  pendingCount: number;
  onClickModeProf: () => void;
}

function WordMiniBadge() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center w-5 h-5 rounded bg-blue-700 text-white font-display text-[11px] font-extrabold leading-none shrink-0"
    >
      W
    </span>
  );
}

function ExcelMiniBadge() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-700 text-white font-display text-[11px] font-extrabold leading-none shrink-0"
    >
      X
    </span>
  );
}

export function TopNav({
  activeTab,
  onSelectTab,
  student,
  onLogoutStudent,
  isProfMode,
  pendingCount,
  onClickModeProf,
}: TopNavProps) {
  const { t } = useLanguage();

  const navItems: {
    id: Exclude<ActiveTab, 'prof'>;
    label: string;
    mobileLabel?: string;
    emoji?: string;
    variant?: 'word' | 'excel';
  }[] = [
    { id: 'accueil', label: t.navAccueil, emoji: '🏠' },
    { id: 'word', label: t.navWord, mobileLabel: t.navWordMobile, variant: 'word' },
    { id: 'excel', label: t.navExcel, mobileLabel: t.navExcelMobile, variant: 'excel' },
    { id: 'lecons', label: t.navLecons, mobileLabel: t.navLeconsMobile, emoji: '📚' },
    { id: 'profil', label: t.navProfil, mobileLabel: t.navProfilMobile, emoji: '🏅' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Zone 1: Brand wordmark INFORMATIQUE COLLÈGE */}
        <button
          type="button"
          onClick={() => onSelectTab('accueil')}
          className="text-sm sm:text-lg font-extrabold tracking-tight text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg px-1"
          dir="ltr"
        >
          <span aria-hidden="true">💻</span>
          <span className="college-logo-brand">INFORMATIQUE COLLÈGE</span>
        </button>

        {/* Zone 2: Exact 5 primary navigation tabs */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-1.5 xl:gap-3"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const isWord = item.variant === 'word';
            const isExcel = item.variant === 'excel';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg px-2.5 ${
                  isActive
                    ? isExcel
                      ? 'text-emerald-700 bg-emerald-50'
                      : isWord
                        ? 'text-blue-700 bg-blue-50'
                        : 'text-blue-600'
                    : isExcel
                      ? 'text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50/70'
                      : isWord
                        ? 'text-blue-700 hover:text-blue-800 hover:bg-blue-50/70'
                        : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {isWord ? (
                  <WordMiniBadge />
                ) : isExcel ? (
                  <ExcelMiniBadge />
                ) : (
                  <span aria-hidden="true">{item.emoji}</span>
                )}
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className={`absolute bottom-0 left-1 right-1 h-0.5 rounded-full ${
                      isExcel ? 'bg-emerald-600' : 'bg-blue-600'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Student Logout + Mode Prof */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <LanguageSwitcher compact />
          {student && onLogoutStudent && (
            <button
              type="button"
              onClick={onLogoutStudent}
              aria-label={t.logout}
              title={`${t.logout} (${student.prenom} ${student.nom})`}
              className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 border border-rose-200 bg-rose-50/90 text-rose-700 hover:bg-rose-100 hover:border-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.logout}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClickModeProf}
            aria-label={isProfMode ? t.espaceProf : t.modeProf}
            className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isProfMode
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {isProfMode ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isProfMode ? t.espaceProf : t.modeProf}
            </span>
            {isProfMode && pendingCount > 0 && (
              <span className="font-mono text-[11px] font-bold">({pendingCount})</span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile & tablet navigation row */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden border-t border-slate-100 bg-white px-1.5 py-1.5 grid grid-cols-5 gap-1"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const isWord = item.variant === 'word';
          const isExcel = item.variant === 'excel';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap flex flex-col items-center justify-center gap-0.5 min-w-0 ${
                isActive
                  ? isExcel
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isWord
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-blue-50 text-blue-700'
                  : isExcel
                    ? 'bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100'
                    : isWord
                      ? 'bg-blue-50/80 text-blue-700 hover:bg-blue-100'
                      : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {isWord ? (
                <WordMiniBadge />
              ) : isExcel ? (
                <ExcelMiniBadge />
              ) : (
                <span aria-hidden="true" className="text-sm leading-none">
                  {item.emoji}
                </span>
              )}
              <span className="truncate max-w-full">{item.mobileLabel ?? item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
