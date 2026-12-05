import { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  X,
  Eye,
  Trash2,
  School as SchoolIcon,
  Users,
  Clock,
  LogOut,
  Save,
  ClipboardList,
  Copy,
  RefreshCw,
  MessageSquare,
  Search,
  ExternalLink,
  Plus,
} from 'lucide-react';
import type {
  GroupeClasse,
  Lesson,
  NiveauClasse,
  ParentAccount,
  PhotoFilter,
  Result,
  School,
  Student,
  StudentRequest,
} from '../types';
import {
  BADGE_CATALOG,
  CLASSES,
  GROUPES,
  PROF_NAME,
  buildParentShareMessage,
  computeDashboardStats,
  filterResultsForProf,
  filterValidatedStudentsForProf,
  formatNiveauOptionLabel,
  formatProfStudentNames,
  formatShortDate,
  getCollegeLevel,
  getLessonsWithRecherche,
  hasStudentPhoto,
  resolveRechercheLink,
} from '../utils/collegeLogic';
import { compressImageToBase64 } from '../utils/mediaAndPdf';
import { useLanguage } from '../context/LanguageContext';
import {
  formatLevelForLang,
  formatTargetGroupForLang,
  getTranslatedLessonTitle,
} from '../utils/i18n';
import { StudentAvatar } from './StudentAvatar';
import { ProfRechercheForm } from './ProfRechercheForm';

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    return true;
  } catch {
    return false;
  }
}

interface ProfDashboardViewProps {
  schools: School[];
  requests: StudentRequest[];
  students: Student[];
  parents: ParentAccount[];
  lessons: Lesson[];
  results: Result[];
  onSaveSchool: (nomEcole: string, codeEcole: string, existingId?: string) => Promise<void>;
  onAcceptRequest: (req: StudentRequest) => Promise<void>;
  onRefuseRequest: (reqId: string) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onUpdateStudentPhoto: (studentId: string, photoUrl: string) => Promise<void>;
  onRegenerateStudentCode: (student: Student) => Promise<string>;
  onSaveRecherche: (lessonId: string, rechercheUrl: string, fallbackSchoolCode?: string) => Promise<void>;
  onOpenLessonRecherche: (lesson: Lesson) => void;
  onExitProfMode: () => void;
}

type ProfSection = 'dashboard' | 'recherches' | 'results' | 'requests' | 'settings';

export function ProfDashboardView({
  schools,
  requests,
  students,
  parents,
  lessons,
  results,
  onSaveSchool,
  onAcceptRequest,
  onRefuseRequest,
  onDeleteStudent,
  onUpdateStudentPhoto,
  onRegenerateStudentCode,
  onSaveRecherche,
  onOpenLessonRecherche,
  onExitProfMode,
}: ProfDashboardViewProps) {
  const { lang, t } = useLanguage();
  const [section, setSection] = useState<ProfSection>(
    requests.length > 0 ? 'requests' : 'dashboard'
  );
  const [rechercheFilterClasse, setRechercheFilterClasse] = useState<'Toutes' | NiveauClasse>('Toutes');
  const [rechercheModalTarget, setRechercheModalTarget] = useState<{
    lesson?: Lesson | null;
    classe?: NiveauClasse | null;
  } | null>(null);
  const [rechercheNotice, setRechercheNotice] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [filterClasse, setFilterClasse] = useState<'Toutes' | NiveauClasse>('Toutes');
  const [filterGroupe, setFilterGroupe] = useState<'Tous' | GroupeClasse>('Tous');
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>('tous');
  const [resultFilterType, setResultFilterType] = useState<'tous' | 'evaluation' | 'exercice'>(
    'tous'
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [regenBusyId, setRegenBusyId] = useState<string | null>(null);
  const [photoBusyId, setPhotoBusyId] = useState<string | null>(null);

  // Paramètres École
  const currentSchool = schools[0] ?? null;
  const [nomEcole, setNomEcole] = useState(currentSchool?.nomEcole ?? '');
  const [codeEcole, setCodeEcole] = useState(currentSchool?.codeEcole ?? '');
  const [savingSchool, setSavingSchool] = useState(false);
  const [schoolMsg, setSchoolMsg] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const selectedStudent = students.find((s) => s.id === selectedStudentId) ?? null;

  const triggerCopy = async (key: string, text: string) => {
    await copyToClipboard(text);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2200);
  };

  const getLinkedParentName = (st: Student): string | null => {
    if (st.parentNom && st.parentNom.trim()) return st.parentNom.trim();
    const linked = parents.find((p) => p.eleveId === st.id || (st.parentId && p.id === st.parentId));
    return linked?.nom?.trim() || null;
  };

  useEffect(() => {
    if (currentSchool) {
      setNomEcole(currentSchool.nomEcole);
      setCodeEcole(currentSchool.codeEcole);
    }
  }, [currentSchool?.id, currentSchool?.nomEcole, currentSchool?.codeEcole]);

  const stats = computeDashboardStats(students, results);
  const allRecherches = getLessonsWithRecherche(lessons);
  const filteredRecherches = allRecherches.filter((l) =>
    rechercheFilterClasse === 'Toutes' ? true : (l.classe || l.niveau) === rechercheFilterClasse
  );

  const handleSaveDashboardRecherche = async (lessonId: string, rechercheUrl: string) => {
    const targetLesson = lessons.find((l) => l.id === lessonId);
    const fallbackCode = targetLesson?.codeEcole || currentSchool?.codeEcole || '';
    await onSaveRecherche(lessonId, rechercheUrl, fallbackCode);
    setRechercheNotice(
      targetLesson
        ? `✅ Recherche sauvegardée pour « ${targetLesson.titre} » (${targetLesson.classe}) et publiée pour les élèves !`
        : '✅ Recherche sauvegardée et publiée pour les élèves !'
    );
  };

  const handleDeleteDashboardRecherche = async (lesson: Lesson) => {
    await onSaveRecherche(lesson.id, '');
    setRechercheNotice(`🗑️ Recherche supprimée pour « ${lesson.titre} ».`);
  };

  const filteredStudents = filterValidatedStudentsForProf(students, {
    searchQuery: studentSearch,
    classe: filterClasse,
    groupe: filterGroupe,
    photoFilter,
  });
  const hasActiveStudentFilter =
    Boolean(studentSearch.trim()) ||
    filterClasse !== 'Toutes' ||
    filterGroupe !== 'Tous' ||
    photoFilter !== 'tous';

  const handleResetStudentFilters = () => {
    setStudentSearch('');
    setFilterClasse('Toutes');
    setFilterGroupe('Tous');
    setPhotoFilter('tous');
  };

  const filteredResults = filterResultsForProf(
    results,
    students,
    filterClasse,
    filterGroupe,
    resultFilterType
  );
  const filteredResultsAverage =
    filteredResults.length > 0
      ? Math.round(
          (filteredResults.reduce((acc, r) => acc + (Number(r.score) || 0), 0) /
            filteredResults.length) *
            10
        ) / 10
      : 0;

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchoolMsg(null);
    if (!nomEcole.trim() || !codeEcole.trim()) {
      setSchoolMsg('⚠️ Remplis le nom du collège et le Code École secret.');
      return;
    }
    setSavingSchool(true);
    try {
      await onSaveSchool(nomEcole.trim(), codeEcole.trim(), currentSchool?.id);
      setSchoolMsg('✅ Collège et Code École sauvegardés dans Firestore en temps réel !');
    } catch {
      setSchoolMsg('⚠️ Impossible d’enregistrer dans Firestore. Vérifie les règles Firebase.');
    } finally {
      setSavingSchool(false);
    }
  };

  const handleProfStudentPhotoChange = async (
    student: Student,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusyId(student.id);
    try {
      const { dataUrl } = await compressImageToBase64(file, 420, 0.78);
      await onUpdateStudentPhoto(student.id, dataUrl);
    } finally {
      setPhotoBusyId(null);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête Espace Professeur */}
      <div className="bg-white rounded-3xl border border-amber-300 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700 mb-1">
            🔐 Mode Professeur actif · {PROF_NAME} · INFORMATIQUE COLLÈGE
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tableau de bord Professeur 🎓
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {currentSchool
              ? `Établissement : ${currentSchool.nomEcole} · Code École : ${currentSchool.codeEcole}`
              : 'Configure ton Collège dans « Paramètres École » pour commencer.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onExitProfMode}
          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Quitter Mode Prof</span>
        </button>
      </div>

      {/* Statistiques temps réel (4 colonnes) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Total Élèves validés</p>
          <p className="font-display text-3xl font-extrabold text-blue-600 tabular-nums mt-1">
            {stats.totalEleves}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Photos élèves (Avec / Sans)</p>
          <p className="font-display text-3xl font-extrabold text-emerald-600 tabular-nums mt-1">
            {stats.totalAvecPhoto}{' '}
            <span className="text-base font-semibold text-slate-400">
              / {stats.totalSansPhoto} sans
            </span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Moyenne des scores</p>
          <p className="font-display text-3xl font-extrabold text-slate-900 tabular-nums mt-1">
            {stats.moyenneScores}{' '}
            <span className="text-base font-semibold text-slate-400">/20</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">Demandes en attente</p>
          <p className="font-display text-3xl font-extrabold text-amber-600 tabular-nums mt-1">
            {requests.length}
          </p>
        </div>
      </div>

      {/* Sous-navigation Espace Prof */}
      <div
        role="tablist"
        aria-label="Sections Mode Prof"
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-2xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'dashboard'}
          onClick={() => setSection('dashboard')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            section === 'dashboard'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>Élèves ({students.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          data-testid="prof-tab-recherches"
          aria-selected={section === 'recherches'}
          onClick={() => setSection('recherches')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            section === 'recherches'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>
            {t.profRecherchesTab} ({allRecherches.length})
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'results'}
          onClick={() => setSection('results')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            section === 'results' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardList className="w-4 h-4" aria-hidden="true" />
          <span>Résultats ({results.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'requests'}
          onClick={() => setSection('requests')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            section === 'requests' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>Demandes en attente ({requests.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'settings'}
          onClick={() => setSection('settings')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            section === 'settings' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <SchoolIcon className="w-4 h-4" aria-hidden="true" />
          <span>Paramètres École</span>
        </button>
      </div>

      {/* SECTION 1 : LISTE DES ÉLÈVES VALIDÉS AVEC PHOTOS RONDES ET FILTRES TOUS / AVEC PHOTO / SANS PHOTO */}
      {section === 'dashboard' && (
        <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {t.profValidatedStudentsTitle}
              </h2>
              <span
                data-testid="validated-students-count"
                className="inline-flex items-center px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-700"
              >
                {hasActiveStudentFilter
                  ? `${t.profFoundCount(filteredStudents.length)} · ${t.profValidatedCount(students.length)}`
                  : t.profValidatedCount(students.length)}
              </span>
            </div>

            {/* Filtres Photo : Tous / Avec photo / Sans photo */}
            <div
              role="group"
              aria-label="Filtrer les élèves par photo"
              data-testid="photo-filter-group"
              className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200"
            >
              <button
                type="button"
                aria-pressed={photoFilter === 'tous'}
                onClick={() => setPhotoFilter('tous')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  photoFilter === 'tous'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {t.profFilterPhotoAll} ({stats.totalEleves})
              </button>
              <button
                type="button"
                aria-pressed={photoFilter === 'avec_photo'}
                onClick={() => setPhotoFilter('avec_photo')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  photoFilter === 'avec_photo'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                📸 {t.profFilterPhotoWith} ({stats.totalAvecPhoto})
              </button>
              <button
                type="button"
                aria-pressed={photoFilter === 'sans_photo'}
                onClick={() => setPhotoFilter('sans_photo')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  photoFilter === 'sans_photo'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                👤 {t.profFilterPhotoWithout} ({stats.totalSansPhoto})
              </button>
            </div>
          </div>

          {/* Barre de recherche + filtre par Niveau (1APIC/2APIC/3APIC) + Groupe + Effacer */}
          <div
            data-testid="validated-students-filter-bar"
            className="flex flex-col sm:flex-row sm:items-center gap-2.5"
          >
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder={t.profSearchStudentPlaceholder}
                aria-label={t.profSearchStudentPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm font-medium text-slate-900"
              />
            </div>

            <select
              aria-label={t.profAllClasses}
              value={filterClasse}
              onChange={(e) => setFilterClasse(e.target.value as 'Toutes' | NiveauClasse)}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-xs sm:text-sm font-bold text-slate-800"
            >
              <option value="Toutes">{t.profAllClasses}</option>
              {CLASSES.map((c) => (
                <option key={c} value={c}>
                  {lang === 'fr' ? formatNiveauOptionLabel(c) : formatLevelForLang(c, lang)}
                </option>
              ))}
            </select>

            <select
              aria-label={t.profAllGroups}
              value={filterGroupe}
              onChange={(e) => setFilterGroupe(e.target.value as 'Tous' | GroupeClasse)}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-xs sm:text-sm font-bold text-slate-800"
            >
              <option value="Tous">{t.profAllGroups}</option>
              {GROUPES.map((g) => (
                <option key={g} value={g}>
                  {formatTargetGroupForLang(g === 'Groupe A' ? 'A' : 'B', lang)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleResetStudentFilters}
              disabled={!hasActiveStudentFilter}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-45 disabled:hover:bg-white text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>{t.profClearFilterBtn}</span>
            </button>
          </div>

          {filteredStudents.length === 0 ? (
            <div
              role="status"
              className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center space-y-2"
            >
              <p className="text-sm font-bold text-slate-700">{t.profNoStudentFound}</p>
              {hasActiveStudentFilter && (
                <button
                  type="button"
                  onClick={handleResetStudentFilters}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  {t.profClearFilterBtn}
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                    <th className="py-3 pe-3 text-start">Photo</th>
                    <th className="py-3 px-3 text-start">Élève</th>
                    <th className="py-3 px-3 text-start">Niveau</th>
                    <th className="py-3 px-3 text-start">Groupe</th>
                    <th className="py-3 px-3 text-start">Code Élève</th>
                    <th className="py-3 px-3 text-start">Parent lié</th>
                    <th className="py-3 ps-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((st) => {
                    const linkedParentName = getLinkedParentName(st);
                    const codeCopied = copiedKey === `code-${st.id}`;
                    const msgCopied = copiedKey === `msg-${st.id}`;
                    const isRegenerating = regenBusyId === st.id;
                    const { frenchFullName, arabicFullName } = formatProfStudentNames(st);
                    return (
                      <tr key={st.id} className="hover:bg-slate-50/70 align-middle">
                        <td className="py-3.5 pe-3">
                          <StudentAvatar
                            photoUrl={st.photo_URL}
                            avatar={st.avatar}
                            name={`${st.prenom} ${st.nom}`}
                            size="sm"
                          />
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                            <span dir="ltr" className="tracking-wide">
                              {frenchFullName}
                            </span>
                            {arabicFullName && (
                              <span dir="rtl" className="text-xs font-semibold text-slate-500">
                                ({arabicFullName})
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            {st.classe} · {st.points} pts
                            {st.derniereActivite ? ` · ${formatShortDate(st.derniereActivite)}` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                          {st.classe}
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                          {st.groupe}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {st.codeEleve ? (
                            <div className="inline-flex items-center gap-2">
                              <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 font-mono text-sm sm:text-base font-extrabold text-amber-950 tracking-wider">
                                {st.codeEleve}
                              </span>
                              <button
                                type="button"
                                onClick={() => triggerCopy(`code-${st.id}`, st.codeEleve!)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                                  codeCopied
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}
                              >
                                {codeCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Copié</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Copier</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs italic text-slate-400">
                              À générer (prochaine connexion)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {linkedParentName ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                              <span aria-hidden="true">👨‍👩‍👧</span>
                              <span>{linkedParentName}</span>
                            </span>
                          ) : (
                            <span className="text-xs italic text-slate-400">Pas encore lié</span>
                          )}
                        </td>
                        <td className="py-3.5 ps-3 text-end">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {st.codeEleve && (
                              <button
                                type="button"
                                onClick={() =>
                                  triggerCopy(
                                    `msg-${st.id}`,
                                    buildParentShareMessage(st.prenom, st.codeEleve!)
                                  )
                                }
                                title="Copier le message prêt à envoyer au parent"
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                                  msgCopied
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'
                                }`}
                              >
                                {msgCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Message copié</span>
                                  </>
                                ) : (
                                  <>
                                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Message parent</span>
                                  </>
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isRegenerating}
                              onClick={async () => {
                                setRegenBusyId(st.id);
                                try {
                                  await onRegenerateStudentCode(st);
                                } finally {
                                  setRegenBusyId(null);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-amber-900 border border-amber-200 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <RefreshCw
                                className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`}
                                aria-hidden="true"
                              />
                              <span>
                                {st.codeEleve ? 'Régénérer' : 'Générer'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedStudentId(st.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold text-slate-700 inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Détail</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setStudentToDelete(st)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* SECTION 1B : RECHERCHES PUBLIÉES (SYNCHRONISÉES AVEC MES LEÇONS ET L'ESPACE ÉLÈVE) */}
      {section === 'recherches' && (
        <section
          data-testid="prof-dashboard-recherches"
          className="bg-white rounded-3xl border border-indigo-200 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {t.profRecherchesTitle} ({allRecherches.length})
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
                {t.profRecherchesSub}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filtrer les recherches par niveau"
                value={rechercheFilterClasse}
                onChange={(e) =>
                  setRechercheFilterClasse(e.target.value as 'Toutes' | NiveauClasse)
                }
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800"
              >
                <option value="Toutes">{t.profAllClasses}</option>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  setRechercheModalTarget({
                    lesson: null,
                    classe: rechercheFilterClasse !== 'Toutes' ? rechercheFilterClasse : null,
                  })
                }
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.lessonsAddRecherche}</span>
              </button>
            </div>
          </div>

          {rechercheNotice && (
            <div
              role="status"
              className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800 flex items-center justify-between gap-3"
            >
              <span>{rechercheNotice}</span>
              <button
                type="button"
                onClick={() => setRechercheNotice(null)}
                className="text-xs font-bold text-emerald-700 hover:underline shrink-0"
              >
                OK
              </button>
            </div>
          )}

          {filteredRecherches.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center space-y-3">
              <div className="text-4xl" aria-hidden="true">
                🔍
              </div>
              <p className="text-sm font-bold text-slate-700">{t.profRecherchesEmpty}</p>
              <button
                type="button"
                onClick={() =>
                  setRechercheModalTarget({
                    lesson: null,
                    classe: rechercheFilterClasse !== 'Toutes' ? rechercheFilterClasse : null,
                  })
                }
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.lessonsAddRecherche}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecherches.map((lesson) => {
                const resolved = resolveRechercheLink(lesson.recherche_URL ?? '');
                return (
                  <div
                    key={`prof-dash-recherche-${lesson.id}`}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-extrabold text-indigo-700">
                          {lesson.classe}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700">
                          {formatTargetGroupForLang(lesson.groupe, lang)}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700">
                          {resolved.providerLabel}
                        </span>
                      </div>
                      <p className="font-display text-base font-extrabold text-slate-900" dir="auto">
                        {getTranslatedLessonTitle(lesson, lang)}
                      </p>
                      <a
                        href={resolved.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline break-all"
                      >
                        <span>{resolved.originalUrl}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenLessonRecherche(lesson)}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.lessonsViewBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRechercheModalTarget({ lesson, classe: lesson.classe })
                        }
                        className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold whitespace-nowrap transition-colors"
                      >
                        {t.lessonsEditBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDashboardRecherche(lesson)}
                        className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap transition-colors"
                      >
                        {t.lessonsDeleteBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2 : RÉSULTATS DES ÉVALUATIONS ET EXERCICES */}
      {section === 'results' && (
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                📊 Résultats des Évaluations &amp; Exercices
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {filteredResults.length}{' '}
                {filteredResults.length > 1 ? 'résultats affichés' : 'résultat affiché'} · Moyenne
                du filtre :{' '}
                <strong className="font-mono text-blue-600">{filteredResultsAverage}/20</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filtrer les résultats par niveau"
                value={filterClasse}
                onChange={(e) => setFilterClasse(e.target.value as 'Toutes' | NiveauClasse)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800"
              >
                <option value="Toutes">Tous les niveaux</option>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filtrer les résultats par groupe"
                value={filterGroupe}
                onChange={(e) => setFilterGroupe(e.target.value as 'Tous' | GroupeClasse)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800"
              >
                <option value="Tous">Tous les groupes</option>
                {GROUPES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filtrer par type d'activité"
                value={resultFilterType}
                onChange={(e) =>
                  setResultFilterType(e.target.value as 'tous' | 'evaluation' | 'exercice')
                }
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800"
              >
                <option value="tous">Tous types</option>
                <option value="evaluation">Évaluations uniquement</option>
                <option value="exercice">Exercices uniquement</option>
              </select>
            </div>
          </div>

          {filteredResults.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center text-sm text-slate-500">
              Aucun résultat trouvé pour ce Niveau et ce Groupe.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                    <th className="py-3 pr-4">Élève</th>
                    <th className="py-3 px-3">Niveau / Groupe</th>
                    <th className="py-3 px-3">Leçon</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Note /20</th>
                    <th className="py-3 pl-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredResults.map((res) => {
                    const st = students.find((s) => s.id === res.studentId);
                    const lessonTitle =
                      lessons.find((l) => l.id === res.lessonId)?.titre ??
                      'Leçon INFORMATIQUE COLLÈGE';
                    const classe = res.classe ?? st?.classe ?? '—';
                    const groupe = res.groupe ?? st?.groupe ?? '—';
                    return (
                      <tr key={res.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4 font-bold text-slate-900 whitespace-nowrap">
                          {st ? (
                            <div className="flex items-center gap-2.5">
                              <StudentAvatar
                                photoUrl={st.photo_URL}
                                avatar={st.avatar}
                                name={`${st.prenom} ${st.nom}`}
                                size="sm"
                              />
                              <span>
                                {st.prenom} {st.nom}
                              </span>
                            </div>
                          ) : (
                            'Élève'
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                          {classe} · {groupe}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-800">{lessonTitle}</td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                              res.type === 'evaluation'
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {res.type === 'evaluation' ? '🎯 Évaluation' : '🧩 Exercice'}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-blue-600 tabular-nums whitespace-nowrap">
                          {res.score} / 20
                        </td>
                        <td className="py-3 pl-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatShortDate(res.date)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* SECTION 3 : DEMANDES EN ATTENTE (TEMPS RÉEL) */}
      {section === 'requests' && (
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              📩 Demandes d&apos;accès en attente
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Dès qu&apos;un élève envoie son inscription, elle apparaît ici instantanément.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center">
              <div className="text-4xl mb-2">✅</div>
              <p className="font-bold text-slate-800">Aucune demande en attente</p>
              <p className="text-sm text-slate-500 mt-1">
                Toutes les demandes d&apos;inscription ont été traitées !
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50"
                >
                  <div className="flex items-center gap-4">
                    <StudentAvatar
                      photoUrl={req.photo_URL}
                      avatar={req.avatar}
                      name={`${req.prenom} ${req.nom}`}
                      size="md"
                    />
                    <div>
                      <p className="font-display text-lg font-extrabold text-slate-900 flex flex-wrap items-center gap-1.5">
                        <span dir="ltr">{formatProfStudentNames(req).frenchFullName}</span>
                        {formatProfStudentNames(req).arabicFullName && (
                          <span dir="rtl" className="text-sm font-semibold text-slate-500">
                            ({formatProfStudentNames(req).arabicFullName})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-600">
                        {req.classe} · {req.groupe} · Code saisi :{' '}
                        <span className="font-mono font-bold">{req.codeEcole}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={actionBusyId === req.id}
                      onClick={async () => {
                        setActionBusyId(req.id);
                        try {
                          await onAcceptRequest(req);
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Accepter</span>
                    </button>
                    <button
                      type="button"
                      disabled={actionBusyId === req.id}
                      onClick={async () => {
                        setActionBusyId(req.id);
                        try {
                          await onRefuseRequest(req.id);
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      <span>Refuser</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SECTION 4 : PARAMÈTRES ÉCOLE (Firestore "schools") */}
      {section === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                🏫 Paramètres de mon Collège
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Définis le nom de ton établissement et le Code École secret (modifiable à tout
                moment). Partage ce code avec tes élèves de 1APIC, 2APIC et 3APIC.
              </p>
            </div>

            {schoolMsg && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm font-semibold text-slate-800">
                {schoolMsg}
              </div>
            )}

            <form onSubmit={handleSaveSchool} className="space-y-4">
              <div>
                <label
                  htmlFor="prof-school-name"
                  className="block text-sm font-bold text-slate-700 mb-1.5"
                >
                  Nom du Collège
                </label>
                <input
                  id="prof-school-name"
                  type="text"
                  required
                  value={nomEcole}
                  onChange={(e) => setNomEcole(e.target.value)}
                  placeholder="Ex : Collège Al Amal"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-sm font-semibold"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-school-code"
                  className="block text-sm font-bold text-slate-700 mb-1.5"
                >
                  Code École secret
                </label>
                <input
                  id="prof-school-code"
                  type="text"
                  required
                  value={codeEcole}
                  onChange={(e) => setCodeEcole(e.target.value)}
                  placeholder="Ex : INFOCOLLEGE-2026"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none font-mono uppercase tracking-wider text-sm font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={savingSchool}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{savingSchool ? 'Sauvegarde…' : 'Enregistrer dans Firestore'}</span>
              </button>
            </form>
          </section>

          <aside className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900 mb-3">
                🚀 Guide rapide — {PROF_NAME}
              </h3>
              <ol className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-blue-600">01.</span>
                  <span>
                    Enregistre ton <strong>Nom de Collège</strong> et ton{' '}
                    <strong>Code École secret</strong> pour ouvrir les inscriptions élèves.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-blue-600">02.</span>
                  <span>
                    Valide les nouveaux élèves dans <strong>Demandes en attente</strong> : ils
                    accèdent aussitôt à <strong>INFORMATIQUE COLLÈGE</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-blue-600">03.</span>
                  <span>
                    Ouvre <strong>Mes Leçons</strong> pour créer des cours par{' '}
                    <strong>Niveau (1APIC / 2APIC / 3APIC)</strong> et{' '}
                    <strong>Groupe</strong>, ajouter des <strong>Recherches</strong> et exporter en
                    PDF.
                  </span>
                </li>
              </ol>
            </div>

            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4">
              <p className="text-xs font-semibold text-blue-700 mb-1">
                Code École actuellement actif
              </p>
              <p className="font-mono text-lg font-extrabold text-blue-950 tracking-wider">
                {currentSchool?.codeEcole || 'Non configuré'}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* MODAL DÉTAIL ÉLÈVE (avec photo ronde et mise à jour photo) */}
      {selectedStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-detail-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-xl my-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <StudentAvatar
                  photoUrl={selectedStudent.photo_URL}
                  avatar={selectedStudent.avatar}
                  name={`${selectedStudent.prenom} ${selectedStudent.nom}`}
                  size="lg"
                />
                <div>
                  <h3
                    id="student-detail-title"
                    className="font-display text-xl font-extrabold text-slate-900"
                  >
                    {selectedStudent.prenom} {selectedStudent.nom}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedStudent.classe} · {selectedStudent.groupe} ·{' '}
                    {getCollegeLevel(selectedStudent.points).emoji}{' '}
                    {getCollegeLevel(selectedStudent.points).nom}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <label className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                      <Camera className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {photoBusyId === selectedStudent.id
                          ? 'Enregistrement…'
                          : hasStudentPhoto(selectedStudent)
                            ? 'Changer la photo'
                            : 'Ajouter une photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={photoBusyId === selectedStudent.id}
                        onChange={(e) => handleProfStudentPhotoChange(selectedStudent, e)}
                        className="sr-only"
                      />
                    </label>
                    {hasStudentPhoto(selectedStudent) && (
                      <button
                        type="button"
                        disabled={photoBusyId === selectedStudent.id}
                        onClick={async () => {
                          setPhotoBusyId(selectedStudent.id);
                          try {
                            await onUpdateStudentPhoto(selectedStudent.id, '');
                          } finally {
                            setPhotoBusyId(null);
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold"
                      >
                        Retirer photo
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fermer le détail"
                onClick={() => setSelectedStudentId(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {selectedStudent.codeEleve && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold text-amber-900">🔑 Code Secret Parent</p>
                  <p className="font-mono text-base font-extrabold text-amber-950 tracking-wider">
                    {selectedStudent.codeEleve}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    triggerCopy(`modal-code-${selectedStudent.id}`, selectedStudent.codeEleve!)
                  }
                  className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {copiedKey === `modal-code-${selectedStudent.id}` ? 'Copié' : 'Copier'}
                  </span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-blue-50 p-3">
                <p className="text-[11px] font-semibold text-blue-700">Points</p>
                <p className="font-display text-2xl font-extrabold text-blue-700 tabular-nums">
                  {selectedStudent.points}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3">
                <p className="text-[11px] font-semibold text-amber-800">Badges</p>
                <p className="font-display text-2xl font-extrabold text-amber-700 tabular-nums">
                  {selectedStudent.badges.length}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3">
                <p className="text-[11px] font-semibold text-emerald-800">Moyenne</p>
                <p className="font-display text-2xl font-extrabold text-emerald-700 tabular-nums">
                  {stats.avgByStudent[selectedStudent.id] ?? 0}/20
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-600 mb-2">Badges obtenus</h4>
              {selectedStudent.badges.length === 0 ? (
                <p className="text-xs text-slate-500">Aucun badge encore gagné.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedStudent.badges.map((bid) => {
                    const def = BADGE_CATALOG.find((b) => b.id === bid);
                    return (
                      <span
                        key={bid}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-800"
                      >
                        {def ? `${def.emoji} ${def.nom}` : bid}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-600 mb-2">Historique des notes</h4>
              {results.filter((r) => r.studentId === selectedStudent.id).length === 0 ? (
                <p className="text-xs text-slate-500">Aucun exercice complété pour l&apos;instant.</p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {results
                    .filter((r) => r.studentId === selectedStudent.id)
                    .map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <span className="font-semibold text-slate-800 truncate pr-2">
                          {lessons.find((l) => l.id === r.lessonId)?.titre ?? 'Leçon'} (
                          {r.type === 'evaluation' ? 'Éval' : 'Exo'})
                        </span>
                        <span className="font-mono font-bold text-blue-600 shrink-0 tabular-nums">
                          {r.score}/20 · {formatShortDate(r.date)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMATION SUPPRESSION ÉLÈVE */}
      {studentToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-student-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3
              id="confirm-delete-student-title"
              className="font-display text-lg font-extrabold text-slate-900"
            >
              Voulez-vous vraiment supprimer cet élève ?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              L&apos;élève{' '}
              <strong>
                {studentToDelete.prenom} {studentToDelete.nom}
              </strong>{' '}
              ({studentToDelete.classe} · {studentToDelete.groupe}) sera supprimé de la liste des
              élèves validés et ne pourra plus se connecter.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingStudent}
                onClick={() => setStudentToDelete(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition-colors"
              >
                Non
              </button>
              <button
                type="button"
                disabled={deletingStudent}
                onClick={async () => {
                  const targetId = studentToDelete.id;
                  setDeletingStudent(true);
                  try {
                    await onDeleteStudent(targetId);
                    if (selectedStudent?.id === targetId) {
                      setSelectedStudentId(null);
                    }
                    setStudentToDelete(null);
                  } finally {
                    setDeletingStudent(false);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-bold transition-colors"
              >
                {deletingStudent ? 'Suppression…' : 'Oui'}
              </button>
            </div>
          </div>
        </div>
      )}

      {rechercheModalTarget && (
        <ProfRechercheForm
          lessons={lessons}
          initialLesson={rechercheModalTarget.lesson}
          initialClasse={rechercheModalTarget.classe}
          onSave={handleSaveDashboardRecherche}
          onClose={() => setRechercheModalTarget(null)}
        />
      )}
    </div>
  );
}
