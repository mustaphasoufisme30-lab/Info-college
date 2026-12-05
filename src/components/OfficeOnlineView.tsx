import { ExternalLink, FileText, Table2 } from 'lucide-react';
import { PROF_NAME } from '../utils/collegeLogic';
import { useLanguage } from '../context/LanguageContext';

interface OfficeOnlineViewProps {
  app: 'word' | 'excel';
}

export function OfficeOnlineView({ app }: OfficeOnlineViewProps) {
  const { t } = useLanguage();
  const isWord = app === 'word';
  
  // Lien pour créer un NOUVEAU document vide - Option 2
  const targetUrl = isWord ? 'https://word.new' : 'https://excel.new';
  const cardTitle = isWord ? t.wordCardTitle : t.excelCardTitle;
  const cardDesc = isWord ? t.wordCardDesc : t.excelCardDesc;
  const badgeLetter = isWord ? 'W' : 'X';

  return (
    <div className="space-y-6">
      <section
        className={`rounded-3xl border overflow-hidden shadow-sm ${
          isWord
            ? 'bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 border-blue-700 text-white'
            : 'bg-gradient-to-br from-emerald-600 via-green-700 to-emerald-900 border-emerald-700 text-white'
        }`}
      >
        <div className="p-7 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-bold">
            <span>INFORMATIQUE COLLÈGE</span>
            <span>·</span>
            <span>{PROF_NAME}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-4xl font-extrabold shadow-md ${isWord ? 'text-blue-700' : 'text-emerald-700'}`}>
              {badgeLetter}
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{cardTitle}</h1>
              <p className="text-sm font-semibold text-white/85 mt-1">1APIC · 2APIC · 3APIC</p>
            </div>
          </div>

          <p className="text-white/90 text-base leading-relaxed max-w-2xl">{cardDesc}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-7 py-3.5 rounded-2xl bg-white font-extrabold text-base shadow-md inline-flex items-center gap-2.5 ${isWord ? 'text-blue-700' : 'text-emerald-800'}`}
            >
              {isWord ? <FileText className="w-5 h-5" /> : <Table2 className="w-5 h-5" />}
              <span>{isWord ? 'Créer un nouveau document Word' : 'Créer un nouveau tableau Excel'}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <p className="text-sm text-white/85 bg-white/10 rounded-xl p-3">
            Sur téléphone : installe l'appli {isWord ? 'Word' : 'Excel'} (gratuite) pour écrire.<br />
            Sur ordinateur : ça s'ouvre directement.
          </p>
        </div>
      </section>
    </div>
  );
}
