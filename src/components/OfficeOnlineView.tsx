import { useEffect, useState } from 'react';
import { ExternalLink, Maximize2, Minimize2, X, FileText, Table2 } from 'lucide-react';
import { EXCEL_ONLINE_URL, PROF_NAME, WORD_ONLINE_URL } from '../utils/collegeLogic';
import { useLanguage } from '../context/LanguageContext';

interface OfficeOnlineViewProps {
  app: 'word' | 'excel';
}

export function OfficeOnlineView({ app }: OfficeOnlineViewProps) {
  const { t } = useLanguage();
  const [isOpenHere, setIsOpenHere] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  // Reset viewer state when switching between Word and Excel pages
  useEffect(() => {
    setIsOpenHere(false);
    setIsFullscreen(false);
    setIframeError(false);
  }, [app]);

  const isWord = app === 'word';
  const targetUrl = isWord ? WORD_ONLINE_URL : EXCEL_ONLINE_URL;
  const pageTitle = isWord ? t.wordPageTitle : t.excelPageTitle;
  const cardTitle = isWord ? t.wordCardTitle : t.excelCardTitle;
  const cardDesc = isWord ? t.wordCardDesc : t.excelCardDesc;
  const openHereLabel = isWord ? t.wordOpenHereBtn : t.excelOpenHereBtn;
  const badgeLetter = isWord ? 'W' : 'X';

  const handleClose = () => {
    setIsFullscreen(false);
    setIsOpenHere(false);
    setIframeError(false);
  };

  return (
    <div className="space-y-6">
      {/* Carte Word bleue ou Carte Excel verte */}
      {!isOpenHere ? (
        <section
          data-testid={`office-card-${app}`}
          className={`rounded-3xl border overflow-hidden shadow-sm ${
            isWord
              ? 'bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 border-blue-700 text-white'
              : 'bg-gradient-to-br from-emerald-600 via-green-700 to-emerald-900 border-emerald-700 text-white'
          }`}
        >
          <div className="p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-bold">
                <span>INFORMATIQUE COLLÈGE</span>
                <span aria-hidden="true">·</span>
                <span>{PROF_NAME}</span>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl bg-white flex items-center justify-center font-display text-4xl font-extrabold shadow-md shrink-0 ${
                    isWord ? 'text-blue-700' : 'text-emerald-700'
                  }`}
                  aria-hidden="true"
                >
                  {badgeLetter}
                </div>
                <div>
                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                    {cardTitle}
                  </h1>
                  <p className="text-sm font-semibold text-white/85 mt-1">
                    1APIC · 2APIC · 3APIC
                  </p>
                </div>
              </div>

              <p className="text-white/90 text-base leading-relaxed max-w-2xl">
                {cardDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIframeError(false);
                    setIsOpenHere(true);
                  }}
                  className={`px-7 py-3.5 rounded-2xl bg-white font-extrabold text-base shadow-md transition-transform hover:scale-[1.01] active:scale-[0.99] inline-flex items-center gap-2.5 ${
                    isWord
                      ? 'text-blue-700 hover:bg-blue-50'
                      : 'text-emerald-800 hover:bg-emerald-50'
                  }`}
                >
                  {isWord ? (
                    <FileText className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Table2 className="w-5 h-5" aria-hidden="true" />
                  )}
                  <span>{openHereLabel}</span>
                </button>

                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
                >
                  <span>{t.officeOpenNewTabBtn}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 hidden lg:flex items-center justify-center">
              <div className="w-full max-w-[260px] rounded-2xl bg-white/12 border border-white/20 p-5 space-y-3 backdrop-blur-xs">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-lg bg-white font-display font-extrabold flex items-center justify-center text-lg ${
                      isWord ? 'text-blue-700' : 'text-emerald-700'
                    }`}
                  >
                    {badgeLetter}
                  </span>
                  <div className="space-y-1 flex-1">
                    <div className="h-2.5 rounded bg-white/70 w-3/4" />
                    <div className="h-2 rounded bg-white/35 w-1/2" />
                  </div>
                </div>
                {isWord ? (
                  <div className="space-y-2 pt-2">
                    <div className="h-2 rounded bg-white/50 w-full" />
                    <div className="h-2 rounded bg-white/40 w-11/12" />
                    <div className="h-2 rounded bg-white/40 w-4/5" />
                    <div className="h-2 rounded bg-white/30 w-5/6" />
                    <div className="h-2 rounded bg-white/30 w-2/3" />
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5 pt-2">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-6 rounded border border-white/25 ${
                          idx < 3 ? 'bg-white/35' : 'bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Zone iframe intégrée 100% largeur, 800px hauteur avec [ Plein écran ] [ Fermer ] et bouton secours */
        <section
          data-testid={`office-iframe-container-${app}`}
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 bg-slate-950 p-3 sm:p-4 flex flex-col gap-3'
              : 'bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm'
          }
        >
          {/* Barre d'outils en haut de l'iframe */}
          <div
            className={`px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b ${
              isFullscreen
                ? 'bg-slate-900 border-slate-800 rounded-2xl text-white'
                : isWord
                  ? 'bg-blue-700 border-blue-800 text-white'
                  : 'bg-emerald-700 border-emerald-800 text-white'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-8 h-8 rounded-lg bg-white font-display font-extrabold flex items-center justify-center text-base shrink-0 ${
                  isWord ? 'text-blue-700' : 'text-emerald-700'
                }`}
                aria-hidden="true"
              >
                {badgeLetter}
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-extrabold truncate">
                  {pageTitle}
                </h1>
                <p className="text-[11px] text-white/80 truncate">{targetUrl}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFullscreen((prev) => !prev)}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors shadow-xs"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.officeExitFullscreenBtn}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.officeFullscreenBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors shadow-xs"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.officeCloseBtn}</span>
              </button>
            </div>
          </div>

          {/* Bandeau secours visible en permanence si Microsoft bloque l'iframe */}
          <div
            data-testid={`office-fallback-banner-${app}`}
            className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm ${
              isFullscreen
                ? 'bg-slate-800 text-slate-100 rounded-xl'
                : isWord
                  ? 'bg-blue-50 border-b border-blue-200 text-blue-950'
                  : 'bg-emerald-50 border-b border-emerald-200 text-emerald-950'
            }`}
          >
            <p className="font-semibold">
              {iframeError
                ? `⚠️ Microsoft bloque l'affichage intégré de ${pageTitle}. Utilisez le bouton secours :`
                : `💡 ${t.officeFallbackNotice}`}
            </p>
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-4 py-2 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors ${
                isWord
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <span>{t.officeOpenNewTabBtn}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Iframe 100% largeur, 800px hauteur (ou flex-1 en plein écran) */}
          <div className={isFullscreen ? 'flex-1 rounded-2xl overflow-hidden bg-white' : 'w-full bg-white'}>
            <iframe
              src={targetUrl}
              title={cardTitle}
              onError={() => setIframeError(true)}
              allow="fullscreen; clipboard-read; clipboard-write"
              className={
                isFullscreen
                  ? 'w-full h-full border-0'
                  : 'w-full h-[800px] border-0 block'
              }
            />
          </div>
        </section>
      )}
    </div>
  );
}
