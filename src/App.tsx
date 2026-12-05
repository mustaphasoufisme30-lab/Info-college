import { useEffect, useRef, useState } from 'react';
import {
  clearParentSession,
  clearStudentSession,
  getPendingRequestId,
  getSavedParentId,
  getSavedStudentId,
  saveParentId,
  savePendingRequestId,
  saveStudentId,
} from './firebase';
import { useCollegeData } from './hooks/useCollegeData';
import type { ActiveTab, Lesson } from './types';
import { IdentificationView } from './components/IdentificationView';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { OfficeOnlineView } from './components/OfficeOnlineView';
import { LessonsView } from './components/LessonsView';
import { ProfileView } from './components/ProfileView';
import { ProfDashboardView } from './components/ProfDashboardView';
import { ProfPinModal } from './components/ProfPinModal';
import { ParentAuthModal } from './components/ParentAuthModal';
import { ParentDashboardView } from './components/ParentDashboardView';
import { useLanguage } from './context/LanguageContext';

export default function App() {
  const { t } = useLanguage();
  const data = useCollegeData();

  const [studentId, setStudentId] = useState<string | null>(() => getSavedStudentId());
  const [parentId, setParentId] = useState<string | null>(() => getSavedParentId());
  const [pendingRequestId, setPendingRequestId] = useState<string | null>(() =>
    getPendingRequestId()
  );
  const [wasRefused, setWasRefused] = useState(false);

  const [isProfMode, setIsProfMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });
  const [showPinModal, setShowPinModal] = useState(false);
  const [showParentModal, setShowParentModal] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('accueil');
  const [homeLessonId, setHomeLessonId] = useState<string | null>(null);
  const [homeLessonSubTab, setHomeLessonSubTab] = useState<'resume' | 'recherche'>('resume');
  const generatedCodeGuardRef = useRef<Set<string>>(new Set());

  const activeStudent = data.students.find((s) => s.id === studentId) ?? null;
  const activeParent = data.parents.find((p) => p.id === parentId) ?? null;
  const pendingRequest = data.requests.find((r) => r.id === pendingRequestId) ?? null;
  const primarySchool = data.schools[0] ?? null;
  const activeProfCode = primarySchool?.codeProf?.trim() || '1234';
  const existingStudentCodes = data.students.map((s) => s.codeEleve ?? '').filter(Boolean);

  // Synchronisation temps réel : dès que Prof Mahfoud Mustapha accepte la demande dans Firestore,
  // l'élève apparaît dans `students` avec le même ID et entre immédiatement !
  useEffect(() => {
    if (!pendingRequestId || data.loading) return;

    const acceptedStudent = data.students.find((s) => s.id === pendingRequestId);
    if (acceptedStudent) {
      saveStudentId(acceptedStudent.id);
      setStudentId(acceptedStudent.id);
      setPendingRequestId(null);
      setWasRefused(false);
      setActiveTab('accueil');
      return;
    }

    const stillPending = data.requests.some((r) => r.id === pendingRequestId);
    if (!stillPending) {
      clearStudentSession();
      setPendingRequestId(null);
      setWasRefused(true);
    }
  }, [pendingRequestId, data.students, data.requests, data.loading]);

  // Si un studentId mémorisé n'existe plus dans Firestore (une fois chargé), retour à l'identification
  useEffect(() => {
    if (studentId && !data.loading && !data.students.some((s) => s.id === studentId)) {
      clearStudentSession();
      setStudentId(null);
    }
  }, [studentId, data.students, data.loading]);

  // Si l'élève connecté existe déjà sans codeEleve, lui générer automatiquement un code dans Firestore
  useEffect(() => {
    if (!activeStudent || activeStudent.codeEleve) return;
    if (generatedCodeGuardRef.current.has(activeStudent.id)) return;
    generatedCodeGuardRef.current.add(activeStudent.id);
    const codes = data.students.map((s) => s.codeEleve ?? '').filter(Boolean);
    data.ensureStudentCode(activeStudent, codes).catch(() => {
      generatedCodeGuardRef.current.delete(activeStudent.id);
    });
  }, [activeStudent, data.students, data.ensureStudentCode]);

  const handleOpenModeProf = () => {
    if (isProfMode) {
      setActiveTab('prof');
    } else {
      setShowPinModal(true);
    }
  };

  const handleUnlockProf = () => {
    setIsProfMode(true);
    setShowPinModal(false);
    setShowParentModal(false);
    setActiveTab('prof');
  };

  const handleOpenLessonFromHome = (
    lesson: Lesson,
    subTab: 'resume' | 'recherche' = 'resume'
  ) => {
    setHomeLessonId(lesson.id);
    setHomeLessonSubTab(subTab);
    setActiveTab('lecons');
  };

  const handleStudentLogout = () => {
    clearStudentSession();
    setStudentId(null);
    setPendingRequestId(null);
    setWasRefused(false);
    setHomeLessonId(null);
    setIsProfMode(false);
    setActiveTab('accueil');
  };

  const handleParentLogout = () => {
    clearParentSession();
    setParentId(null);
    setShowParentModal(false);
  };

  const isAuthenticated = Boolean(activeStudent) || isProfMode;
  const totalPendingNotifications = data.requests.length;

  // Écran de chargement initial bref pendant la connexion Firestore
  if (data.loading && !isProfMode) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex flex-col items-center justify-center p-6 text-center">
        <div className="text-5xl mb-4">💻</div>
        <h1 className="college-logo-brand text-2xl font-extrabold text-blue-600">
          INFORMATIQUE COLLÈGE
        </h1>
        <p className="text-sm text-slate-500 mt-2">{t.loadingSchool}</p>
      </div>
    );
  }

  // 0. ESPACE PARENT (Strictement limité à son unique enfant lié)
  if (activeParent && !isProfMode) {
    return (
      <ParentDashboardView
        parent={activeParent}
        school={primarySchool}
        students={data.students}
        lessons={data.lessons}
        results={data.results}
        onLogout={handleParentLogout}
      />
    );
  }

  // 1. IDENTIFICATION OBLIGATOIRE AU DÉBUT (tant que l'élève n'est pas validé et que Mode Prof n'est pas actif)
  if (!isAuthenticated) {
    return (
      <>
        <IdentificationView
          schools={data.schools}
          students={data.students}
          pendingRequest={pendingRequest}
          wasRefused={wasRefused}
          firestoreWarning={data.firestoreWarning}
          onSubmitRequest={async (payload) => {
            setWasRefused(false);
            const reqId = await data.createStudentRequest(payload);
            savePendingRequestId(reqId);
            setPendingRequestId(reqId);
          }}
          onReconnectValidatedStudent={(existingId) => {
            clearParentSession();
            setParentId(null);
            saveStudentId(existingId);
            setStudentId(existingId);
            setPendingRequestId(null);
            setWasRefused(false);
            setActiveTab('accueil');
            const matched = data.students.find((s) => s.id === existingId);
            if (matched && !matched.codeEleve && !generatedCodeGuardRef.current.has(matched.id)) {
              generatedCodeGuardRef.current.add(matched.id);
              data.ensureStudentCode(matched, existingStudentCodes).catch(() => {
                generatedCodeGuardRef.current.delete(matched.id);
              });
            }
          }}
          onResetPending={() => {
            clearStudentSession();
            setPendingRequestId(null);
            setWasRefused(false);
          }}
          onOpenProfModal={() => setShowPinModal(true)}
          onOpenParentModal={() => setShowParentModal(true)}
        />
        {showPinModal && (
          <ProfPinModal
            currentCode={activeProfCode}
            onSuccess={handleUnlockProf}
            onClose={() => setShowPinModal(false)}
            onChangeProfCode={(newCode) => data.saveProfCode(newCode, primarySchool)}
          />
        )}
        {showParentModal && (
          <ParentAuthModal
            schools={data.schools}
            students={data.students}
            parents={data.parents}
            onLinkParent={data.linkParentToStudent}
            onParentAuthenticated={(newParentId) => {
              saveParentId(newParentId);
              setParentId(newParentId);
              setStudentId(null);
              setPendingRequestId(null);
              setShowParentModal(false);
            }}
            onClose={() => setShowParentModal(false)}
          />
        )}
      </>
    );
  }

  // 2. APPLICATION PRINCIPALE : [ Accueil ] [ Word en ligne ] [ Excel en ligne ] [ Mes Leçons ] [ Profil ] + Mode Prof
  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setHomeLessonId(null);
          setHomeLessonSubTab('resume');
          setActiveTab(tab);
        }}
        student={activeStudent}
        onLogoutStudent={handleStudentLogout}
        isProfMode={isProfMode}
        pendingCount={totalPendingNotifications}
        onClickModeProf={handleOpenModeProf}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {data.firestoreWarning && (
          <div
            role="alert"
            className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900"
          >
            <strong>⚠️ Firestore :</strong> {data.firestoreWarning}
          </div>
        )}

        {activeTab === 'accueil' && (
          <HomeView
            student={activeStudent}
            school={primarySchool}
            lessons={data.lessons}
            isProfMode={isProfMode}
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenLessonFromHome={handleOpenLessonFromHome}
          />
        )}

        {activeTab === 'word' && <OfficeOnlineView app="word" />}

        {activeTab === 'excel' && <OfficeOnlineView app="excel" />}

        {activeTab === 'lecons' && (
          <LessonsView
            lessons={data.lessons}
            exercises={data.exercises}
            results={data.results}
            student={activeStudent}
            school={primarySchool}
            isProfMode={isProfMode}
            initialLessonId={homeLessonId}
            initialSubTab={homeLessonSubTab}
            onClearInitialLesson={() => {
              setHomeLessonId(null);
              setHomeLessonSubTab('resume');
            }}
            onCreateLesson={data.createLesson}
            onUpdateLesson={data.updateLesson}
            onSaveRecherche={data.saveLessonRecherche}
            onDeleteLesson={data.deleteLesson}
            onSaveExercise={data.saveExerciseDoc}
            onRecordResult={data.recordQuizResult}
          />
        )}

        {activeTab === 'profil' && (
          <ProfileView
            student={activeStudent}
            results={data.results}
            lessons={data.lessons}
            onOpenWord={() => setActiveTab('word')}
            onOpenExcel={() => setActiveTab('excel')}
            onUpdateStudentPhoto={data.updateStudentPhoto}
            onSwitchStudent={handleStudentLogout}
          />
        )}

        {activeTab === 'prof' && isProfMode && (
          <ProfDashboardView
            schools={data.schools}
            requests={data.requests}
            students={data.students}
            parents={data.parents}
            lessons={data.lessons}
            results={data.results}
            onSaveSchool={data.saveSchool}
            onAcceptRequest={(req) => data.acceptStudentRequest(req, existingStudentCodes)}
            onRefuseRequest={data.refuseStudentRequest}
            onDeleteStudent={data.deleteStudent}
            onUpdateStudentPhoto={data.updateStudentPhoto}
            onRegenerateStudentCode={(st) =>
              data.regenerateStudentCode(st, existingStudentCodes)
            }
            onSaveRecherche={data.saveLessonRecherche}
            onOpenLessonRecherche={(lesson) => handleOpenLessonFromHome(lesson, 'recherche')}
            onExitProfMode={() => {
              setIsProfMode(false);
              setActiveTab('accueil');
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            💻{' '}
            <span className="college-logo-brand font-extrabold text-blue-600">
              INFORMATIQUE COLLÈGE
            </span>{' '}
            · {primarySchool?.nomEcole || t.footerSchoolFallback}
          </span>
          <span>{t.footerCopyright}</span>
        </div>
      </footer>

      {showPinModal && (
        <ProfPinModal
          currentCode={activeProfCode}
          onSuccess={handleUnlockProf}
          onClose={() => setShowPinModal(false)}
          onChangeProfCode={(newCode) => data.saveProfCode(newCode, primarySchool)}
        />
      )}
    </div>
  );
}
