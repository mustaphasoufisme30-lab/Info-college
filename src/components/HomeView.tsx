import { ArrowRight, BookOpen, Trophy, FileText, Table2 } from 'lucide-react';
import type { ActiveTab, Lesson, School, Student } from '../types';
import {
  PROF_NAME,
  filterLessonsForStudent,
  getAvatarEmoji,
  getCollegeLevel,
  getLessonsWithRecherche,
} from '../utils/collegeLogic';
import { useLanguage } from '../context/LanguageContext';
import {
  formatTargetGroupForLang,
  getTranslatedLessonTitle,
  translateCollegeLevelName,
} from '../utils/i18n';
import { StudentAvatar } from './StudentAvatar';

interface HomeViewProps {
  student: Student | null;
  school: School | null;
  lessons: Lesson[];
  isProfMode: boolean;
  onNavigate: (tab: ActiveTab) => void;
  onOpenLessonFromHome: (lesson: Lesson, subTab?: 'resume' | 'recherche') => void;
}

export function HomeView({
  student,
  school,
  lessons,
  isProfMode,
  onNavigate,
  onOpenLessonFromHome,
}: HomeViewProps) {
  const { lang, t } = useLanguage();

  const studentLessons =
    student && !isProfMode
      ? filterLessonsForStudent(lessons, student, school?.codeEcole).filter(
          (l) => l.statut === 'publie'
        )
      : student
        ? filterLessonsForStudent(lessons, student, school?.codeEcole)
        : lessons;

  const visibleRecherches = getLessonsWithRecherche(studentLessons);

  const levelInfo = getCollegeLevel(student?.points ?? 0);

  return (
    <div className="space-y-8">
      {/* Hero section 2-column balanced split (same design as original) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-600 mb-2">
              {school ? `🏫 ${school.nomEcole} · ${PROF_NAME}` : t.homeDefaultSchool}
              {student ? ` · ${student.classe} · ${student.groupe}` : ''}
            </p>
            <div className="flex items-center gap-3.5 mb-4">
              {student && (
                <StudentAvatar
                  photoUrl={student.photo_URL}
                  avatar={student.avatar}
                  name={`${student.prenom} ${student.nom}`}
                  size="md"
                />
              )}
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {student
                  ? t.homeWelcomeStudent(student.prenom, getAvatarEmoji(student.avatar))
                  : t.homeWelcomeGuest}
              </h1>
            </div>
            <p className="text-slate-600 text-base leading-relaxed max-w-xl mb-6">
              {t.homeSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('lecons')}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{t.homeBtnLessons}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('word')}
              className="px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>{t.homeBtnWord}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('excel')}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm"
            >
              <Table2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.homeBtnExcel}</span>
            </button>
          </div>
        </div>

        {/* Visual right card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-600 rounded-3xl border border-slate-200 overflow-hidden p-6 sm:p-7 text-white flex flex-col justify-between min-h-[240px]">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-xl bg-white/15 border border-white/25 text-xs font-extrabold">
              1APIC · 2APIC · 3APIC
            </span>
            <span className="text-xs font-bold text-white/90">{PROF_NAME}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 my-4">
            <button
              type="button"
              onClick={() => onNavigate('word')}
              className="rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 p-4 text-start transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-blue-700 font-display text-xl font-extrabold flex items-center justify-center mb-2.5 shadow-xs">
                W
              </div>
              <p className="font-display font-extrabold text-sm">{t.navWord}</p>
              <p className="text-[11px] text-white/80 mt-0.5">Microsoft Word</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('excel')}
              className="rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 p-4 text-start transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 font-display text-xl font-extrabold flex items-center justify-center mb-2.5 shadow-xs">
                X
              </div>
              <p className="font-display font-extrabold text-sm">{t.navExcel}</p>
              <p className="text-[11px] text-white/80 mt-0.5">Microsoft Excel</p>
            </button>
          </div>

          <p className="college-logo-brand text-xs font-extrabold tracking-wide text-white/90">
            💻 INFORMATIQUE COLLÈGE
          </p>
        </div>
      </section>

      {/* Bandeau Progression Élève (si élève actif) */}
      {student && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-3xl shrink-0">
              {levelInfo.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500">{t.homeCurrentLevel}</p>
              <p className="font-display text-lg font-extrabold text-slate-900 truncate">
                {translateCollegeLevelName(levelInfo.nom, lang)}
              </p>
              <div className="mt-2 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.homePointsLabel}</p>
              <p className="font-display text-3xl font-extrabold text-blue-600 tabular-nums mt-0.5">
                {student.points}{' '}
                <span className="text-base font-semibold text-slate-500">pts</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {levelInfo.nextThreshold
                  ? t.homePointsToNext(levelInfo.pointsToNext)
                  : t.homeMaxLevel}
              </p>
            </div>
            <span className="text-4xl" aria-hidden="true">
              ⚡
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profil')}
            className="bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 p-5 flex items-center justify-between text-start transition-colors"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{t.homeMyBadges}</p>
              <p className="font-display text-3xl font-extrabold text-amber-600 tabular-nums mt-0.5">
                {student.badges.length}
              </p>
              <p className="text-xs text-blue-600 font-semibold mt-1 inline-flex items-center gap-1">
                <span>{t.homeSeeCollection}</span>
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              </p>
            </div>
            <span className="text-4xl" aria-hidden="true">
              🏅
            </span>
          </button>
        </section>
      )}

      {/* Section double : Leçons + Bureautique en ligne */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {student
                ? t.homeStudentLessons(student.classe, student.groupe)
                : t.homeLatestLessons}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('lecons')}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              {t.homeSeeAll}
            </button>
          </div>

          {studentLessons.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center">
              <div className="text-4xl mb-2">📖</div>
              <p className="font-semibold text-slate-800">{t.homeNoLessons}</p>
              <p className="text-sm text-slate-500 mt-1">{t.homeNoLessonsSub}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {studentLessons.slice(0, 4).map((lesson) => {
                const hasRecherche = Boolean(lesson.recherche_URL?.trim());
                return (
                  <div
                    key={lesson.id}
                    className="w-full p-4 rounded-2xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors flex flex-wrap items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLessonFromHome(lesson, 'resume')}
                      className="flex-1 min-w-0 text-start"
                    >
                      <p className="font-bold text-slate-900 truncate">
                        {getTranslatedLessonTitle(lesson, lang)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {lesson.classe} · {formatTargetGroupForLang(lesson.groupe, lang)} ·{' '}
                        {t.homeLessonMeta}
                      </p>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      {hasRecherche && (
                        <button
                          type="button"
                          onClick={() => onOpenLessonFromHome(lesson, 'recherche')}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap transition-colors"
                        >
                          {t.lessonsSeeRecherche}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={getTranslatedLessonTitle(lesson, lang)}
                        onClick={() => onOpenLessonFromHome(lesson, 'resume')}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors"
                      >
                        <ArrowRight
                          className="w-4 h-4 rtl:rotate-180"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              💻 {t.homeOfficeToolsTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{t.homeOfficeToolsSub}</p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('word')}
              className="w-full p-4 rounded-2xl bg-blue-50 hover:bg-blue-100/80 border border-blue-200 text-start flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-blue-700 text-white font-display text-xl font-extrabold flex items-center justify-center shrink-0">
                  W
                </span>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-blue-950 truncate">
                    {t.wordCardTitle}
                  </p>
                  <p className="text-xs text-blue-800/80 truncate">{t.wordOpenHereBtn}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-700 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('excel')}
              className="w-full p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-start flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-emerald-700 text-white font-display text-xl font-extrabold flex items-center justify-center shrink-0">
                  X
                </span>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-emerald-950 truncate">
                    {t.excelCardTitle}
                  </p>
                  <p className="text-xs text-emerald-800/80 truncate">{t.excelOpenHereBtn}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Section dédiée : Recherches publiées pour l'élève (ou aperçu prof) */}
      {visibleRecherches.length > 0 && (
        <section
          data-testid="home-recherches-section"
          className="bg-white rounded-3xl border border-indigo-200 p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {t.homeRecherchesTitle} ({visibleRecherches.length})
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">{t.homeRecherchesSub}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lecons')}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              {t.homeSeeAll}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleRecherches.map((lesson) => (
              <div
                key={`home-recherche-${lesson.id}`}
                className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate" dir="auto">
                    {getTranslatedLessonTitle(lesson, lang)}
                  </p>
                  <p className="text-xs text-indigo-700 font-semibold mt-0.5">
                    {lesson.classe} · {formatTargetGroupForLang(lesson.groupe, lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLessonFromHome(lesson, 'recherche')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold whitespace-nowrap shadow-xs transition-colors"
                >
                  {t.lessonsSeeRecherche}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
