import { useState } from 'react';
import { Camera, Check, Copy, FileText, Lock, LogOut, Table2, Trash2 } from 'lucide-react';
import type { Lesson, Result, Student } from '../types';
import {
  BADGE_CATALOG,
  formatShortDate,
  getCollegeLevel,
  hasStudentPhoto,
} from '../utils/collegeLogic';
import { compressImageToBase64 } from '../utils/mediaAndPdf';
import { useLanguage } from '../context/LanguageContext';
import { getTranslatedLessonTitle, translateCollegeLevelName } from '../utils/i18n';
import { StudentAvatar } from './StudentAvatar';

interface ProfileViewProps {
  student: Student | null;
  results: Result[];
  lessons: Lesson[];
  onOpenWord: () => void;
  onOpenExcel: () => void;
  onUpdateStudentPhoto: (studentId: string, photoUrl: string) => Promise<void>;
  onSwitchStudent: () => void;
}

const LEVELS_GUIDE = [
  { label: 'Apprenti', range: '0 - 50 pts', emoji: '🌱' },
  { label: 'Informaticien', range: '51 - 150 pts', emoji: '💻' },
  { label: 'Super Informaticien', range: '151 - 300 pts', emoji: '🚀' },
  { label: 'Maître Informaticien', range: '300+ pts', emoji: '👑' },
];

async function copyTextSafely(text: string): Promise<boolean> {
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

export function ProfileView({
  student,
  results,
  lessons,
  onOpenWord,
  onOpenExcel,
  onUpdateStudentPhoto,
  onSwitchStudent,
}: ProfileViewProps) {
  const { lang, t } = useLanguage();
  const [copiedCode, setCopiedCode] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  if (!student) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
        <div className="text-5xl mb-3">🎓</div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          {t.profileNotConnected}
        </h1>
        <button
          type="button"
          onClick={onSwitchStudent}
          className="mt-5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
        >
          {t.profileOpenIdentification}
        </button>
      </div>
    );
  }

  const levelInfo = getCollegeLevel(student.points);
  const myResults = results.filter((r) => r.studentId === student.id);
  const earnedBadgeSet = new Set(student.badges ?? []);

  const handleCopyStudentCode = async () => {
    if (!student.codeEleve) return;
    await copyTextSafely(student.codeEleve);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2500);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const { dataUrl } = await compressImageToBase64(file, 420, 0.78);
      await onUpdateStudentPhoto(student.id, dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Impossible de mettre à jour la photo.');
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      await onUpdateStudentPhoto(student.id, '');
    } catch {
      setPhotoError('Impossible de supprimer la photo pour le moment.');
    } finally {
      setPhotoBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Carte jaune : Code Secret pour les Parents */}
      <section className="bg-amber-50 rounded-3xl border-2 border-amber-300 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-amber-950 flex items-center gap-2">
              <span aria-hidden="true">🔑</span>
              <span>Ton Code Secret pour tes Parents</span>
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-amber-800">
              Ne le donne qu&apos;à tes parents ! Ils pourront suivre tes progrès dans l&apos;Espace
              Parent.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-white border-2 border-amber-300 font-mono text-lg sm:text-xl font-extrabold tracking-wider text-amber-950 select-all">
              {student.codeEleve || 'Génération…'}
            </div>
            <button
              type="button"
              disabled={!student.codeEleve}
              onClick={handleCopyStudentCode}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-xs ${
                copiedCode
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 text-slate-950 disabled:opacity-50'
              }`}
            >
              {copiedCode ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copier</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Accès rapide Word en ligne & Excel en ligne */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-blue-50/80 rounded-3xl border border-blue-200 p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-blue-950 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <span>{t.wordCardTitle}</span>
            </h2>
            <p className="text-xs text-blue-900/80 mt-1">
              Ouvre Microsoft Word directement dans INFORMATIQUE COLLÈGE.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWord}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-xs transition-colors"
          >
            {t.wordOpenHereBtn}
          </button>
        </div>

        <div className="bg-emerald-50/80 rounded-3xl border border-emerald-200 p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-emerald-950 flex items-center gap-2">
              <Table2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{t.excelCardTitle}</span>
            </h2>
            <p className="text-xs text-emerald-900/80 mt-1">
              Ouvre Microsoft Excel directement dans INFORMATIQUE COLLÈGE.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExcel}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-xs transition-colors"
          >
            {t.excelOpenHereBtn}
          </button>
        </div>
      </section>

      {/* Carte Identité (Photo élève ronde) & Progression */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-5">
            <StudentAvatar
              photoUrl={student.photo_URL}
              avatar={student.avatar}
              name={`${student.prenom} ${student.nom}`}
              size="xl"
            />
            <div>
              <p className="text-xs font-semibold text-blue-600 mb-1">
                {student.classe} · {student.groupe}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                {student.prenom} {student.nom}
              </h1>
              <p className="text-sm font-bold text-slate-700 mt-1">
                {levelInfo.emoji} {translateCollegeLevelName(levelInfo.nom, lang)}
              </p>

              {/* Modifier ou ajouter sa photo ronde */}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <label className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {photoBusy
                      ? 'Enregistrement…'
                      : hasStudentPhoto(student)
                        ? t.idPhotoChangeBtn
                        : t.idPhotoAddBtn}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={photoBusy}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
                {hasStudentPhoto(student) && (
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={handleRemovePhoto}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.idPhotoRemoveBtn}</span>
                  </button>
                )}
              </div>
              {photoError && (
                <p role="alert" className="text-xs font-semibold text-rose-600 mt-1.5">
                  ⚠️ {photoError}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="px-5 py-3.5 rounded-2xl bg-blue-50 border border-blue-100 text-center">
              <p className="text-xs font-semibold text-blue-700">{t.homePointsLabel}</p>
              <p className="font-display text-3xl font-extrabold text-blue-600 tabular-nums">
                {student.points}
              </p>
            </div>
            <div className="px-5 py-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center">
              <p className="text-xs font-semibold text-amber-800">Badges gagnés</p>
              <p className="font-display text-3xl font-extrabold text-amber-600 tabular-nums">
                {student.badges.length}
              </p>
            </div>
          </div>
        </div>

        {/* Barre de progression vers le niveau suivant */}
        <div className="mt-7 pt-6 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-bold text-slate-800">Progression vers le niveau suivant</span>
            <span className="font-mono text-xs font-bold text-blue-600 tabular-nums">
              {levelInfo.nextThreshold
                ? `${student.points} / ${levelInfo.nextThreshold} pts (encore ${levelInfo.pointsToNext} pts !)`
                : 'Niveau Maître Informaticien atteint ! 👑'}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={levelInfo.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progression vers le niveau suivant"
            className="h-4 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200"
          >
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>

          {/* Repères des 4 paliers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {LEVELS_GUIDE.map((tier) => {
              const isCurrent = levelInfo.nom === tier.label;
              return (
                <div
                  key={tier.label}
                  className={`p-3 rounded-xl border text-xs ${
                    isCurrent
                      ? 'bg-blue-50 border-blue-300 text-blue-950 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div>
                    {tier.emoji} {translateCollegeLevelName(tier.label, lang)}
                  </div>
                  <div className="font-mono text-[11px] opacity-80 mt-0.5">{tier.range}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collection de Badges */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              🏅 Ma Collection de Badges
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Tes badges gagnés brillent en couleur · Les autres t&apos;attendent derrière leur
              cadenas !
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-slate-700 tabular-nums">
            {BADGE_CATALOG.filter((b) => earnedBadgeSet.has(b.id)).length} / {BADGE_CATALOG.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {BADGE_CATALOG.map((badge) => {
            const unlocked = earnedBadgeSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 flex flex-col items-center text-center transition-all ${
                  unlocked
                    ? `${badge.colorClass} shadow-xs`
                    : 'bg-slate-100/80 border-slate-200 text-slate-400 grayscale'
                }`}
              >
                <div className="relative mb-2">
                  <span className="text-4xl block" aria-hidden="true">
                    {badge.emoji}
                  </span>
                  {!unlocked && (
                    <span
                      title="Badge verrouillé"
                      className="absolute -bottom-1 -right-2 w-6 h-6 rounded-full bg-slate-700 text-white flex items-center justify-center"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <h3
                  className={`font-display text-sm font-extrabold ${
                    unlocked ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  {badge.nom}
                </h3>
                <p className="text-[11px] leading-snug mt-1 opacity-85">{badge.description}</p>
                <span className="mt-2 text-[11px] font-bold">
                  {unlocked ? 'Gagné ✅' : 'Verrouillé 🔒'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Historique des résultats */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            📊 Mes derniers résultats
          </h2>
          <button
            type="button"
            onClick={onSwitchStudent}
            className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Se déconnecter</span>
          </button>
        </div>

        {myResults.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Tu n&apos;as pas encore terminé d&apos;exercice. Va dans l&apos;onglet{' '}
            <strong>Mes Leçons</strong> pour gagner tes premiers points ! 🚀
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                  <th className="py-2.5 pr-4">Leçon</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Note /20</th>
                  <th className="py-2.5 pl-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myResults.slice(0, 12).map((res) => {
                  const foundLesson = lessons.find((l) => l.id === res.lessonId);
                  const lessonTitle = foundLesson
                    ? getTranslatedLessonTitle(foundLesson, lang)
                    : 'INFORMATIQUE COLLÈGE';
                  return (
                    <tr key={res.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{lessonTitle}</td>
                      <td className="py-3 px-4 text-slate-600">
                        {res.type === 'evaluation' ? t.lessonsTabEvaluation : t.lessonsTabExercise}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-blue-600 tabular-nums">
                        {res.score} / 20
                      </td>
                      <td className="py-3 pl-4 text-slate-500 text-xs">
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
    </div>
  );
}
