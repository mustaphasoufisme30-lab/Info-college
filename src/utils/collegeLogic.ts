import type {
  AvatarKey,
  ExerciseQuestion,
  GroupeClasse,
  Lesson,
  MatiereType,
  NiveauClasse,
  PhotoFilter,
  QuestionType,
  Result,
  School,
  Student,
  TargetGroupe,
} from '../types';

export const SITE_NAME = 'INFORMATIQUE COLLÈGE';
export const PROF_NAME = 'Prof Mahfoud Mustapha';
export const WORD_ONLINE_URL = 'https://www.microsoft365.com/launch/word';
export const EXCEL_ONLINE_URL = 'https://www.microsoft365.com/launch/excel';

export const CLASSES: NiveauClasse[] = ['1APIC', '2APIC', '3APIC'];
export const MATIERES: MatiereType[] = ['Microsoft Word', 'Microsoft Excel'];
export const GROUPES: GroupeClasse[] = ['Groupe A', 'Groupe B'];
export const TARGET_GROUPES: TargetGroupe[] = ['Tous', 'A', 'B'];

export const AVATARS: { key: AvatarKey; emoji: string; label: string }[] = [
  { key: 'fille', emoji: '👧', label: 'Fille' },
  { key: 'garcon', emoji: '👦', label: 'Garçon' },
];

export interface BadgeDef {
  id: string;
  nom: string;
  emoji: string;
  description: string;
  colorClass: string;
}

export const BADGE_CATALOG: BadgeDef[] = [
  {
    id: 'premier_pas',
    nom: 'Premier Pas',
    emoji: '🌱',
    description: 'Terminer ton premier exercice sur INFORMATIQUE COLLÈGE',
    colorClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  },
  {
    id: 'expert_word',
    nom: 'As de Word',
    emoji: '📘',
    description: 'Obtenir au moins 16/20 dans un exercice ou une évaluation',
    colorClass: 'bg-blue-50 border-blue-200 text-blue-900',
  },
  {
    id: 'expert_excel',
    nom: 'Pro d’Excel',
    emoji: '📊',
    description: 'Réussir avec brio un travail sur tableur ou calcul',
    colorClass: 'bg-green-50 border-green-200 text-green-900',
  },
  {
    id: 'sans_faute',
    nom: 'Sans Faute 20/20',
    emoji: '🏆',
    description: 'Obtenir la note parfaite de 20/20',
    colorClass: 'bg-amber-50 border-amber-300 text-amber-950',
  },
  {
    id: 'perseverant',
    nom: 'Collégien Motivé',
    emoji: '⚡',
    description: 'Participer régulièrement aux évaluations de Prof Mahfoud Mustapha',
    colorClass: 'bg-indigo-50 border-indigo-200 text-indigo-900',
  },
];

export const PROF_RECHERCHE_TIP =
  'Astuce : tu peux coller un lien Google Drive (partagé en lecture), une vidéo YouTube, un tutoriel Microsoft Word/Excel, Wikipedia ou tout site éducatif en https://.';

export function generateUid(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function getAvatarEmoji(avatar: AvatarKey): string {
  return avatar === 'fille' ? '👧' : '👦';
}

export function hasStudentPhoto(student: { photo_URL?: string } | null | undefined): boolean {
  return Boolean(student?.photo_URL && student.photo_URL.trim().length > 0);
}

export function normalizeAnswerText(input: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeFrenchNameInput(value: string): string {
  return value
    .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s'-]/g, '')
    .replace(/\s{2,}/g, ' ')
    .toUpperCase();
}

export function normalizeSchoolCode(code: string | undefined): string {
  return (code || '').trim().toUpperCase().replace(/\s+/g, '');
}

export function normalizeClassValue(classe: string | undefined): NiveauClasse {
  const clean = (classe || '').trim().toUpperCase().replace(/\s+/g, '');
  if (clean === '2APIC' || clean === '2AC' || clean === '2EME') return '2APIC';
  if (clean === '3APIC' || clean === '3AC' || clean === '3EME') return '3APIC';
  return '1APIC';
}

export function normalizeMatiereValue(matiere: string | undefined): MatiereType {
  const clean = normalizeAnswerText(matiere || '');
  if (clean.includes('excel')) return 'Microsoft Excel';
  return 'Microsoft Word';
}

export function formatAnneeCollege(classe: NiveauClasse): string {
  switch (classe) {
    case '1APIC':
      return '1ère Année Collège';
    case '2APIC':
      return '2ème Année Collège';
    case '3APIC':
      return '3ème Année Collège';
    default:
      return classe;
  }
}

export function formatNiveauOptionLabel(classe: NiveauClasse): string {
  return `${classe} (${formatAnneeCollege(classe)})`;
}

export function formatTargetGroupLabel(groupe: TargetGroupe | string): string {
  const g = (groupe || 'Tous').trim();
  if (g === 'A' || g === 'Groupe A') return 'Groupe A';
  if (g === 'B' || g === 'Groupe B') return 'Groupe B';
  return 'Tous les groupes';
}

export function formatShortDate(isoOrDate?: string): string {
  if (!isoOrDate) return '';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function verifySchoolCode(input: string, schools: School[]): School | null {
  const normalized = normalizeSchoolCode(input);
  if (!normalized) return null;
  return (
    schools.find((s) => normalizeSchoolCode(s.codeEcole) === normalized) ?? null
  );
}

export function findStudentByNomPrenom(
  nom: string,
  prenom: string,
  students: Student[]
): Student | null {
  const n = normalizeAnswerText(nom);
  const p = normalizeAnswerText(prenom);
  if (!n || !p) return null;

  return (
    students.find((s) => {
      const sn = normalizeAnswerText(s.nom);
      const sp = normalizeAnswerText(s.prenom);
      const snAr = normalizeAnswerText(s.nomArabe ?? '');
      const spAr = normalizeAnswerText(s.prenomArabe ?? '');
      return (
        (sn === n && sp === p) ||
        (sn === p && sp === n) ||
        (snAr && spAr && ((snAr === n && spAr === p) || (snAr === p && spAr === n)))
      );
    }) ?? null
  );
}

export function formatProfStudentNames(student: {
  nom: string;
  prenom: string;
  nomArabe?: string;
  prenomArabe?: string;
}): { frenchFullName: string; arabicFullName: string } {
  const frenchFullName = `${(student.nom || '').toUpperCase()} ${(student.prenom || '').toUpperCase()}`.trim();
  const arabicFullName = `${student.prenomArabe || ''} ${student.nomArabe || ''}`.trim();
  return { frenchFullName, arabicFullName };
}

export function generateStudentCode(
  prenom: string,
  classe: NiveauClasse,
  existingCodes: string[]
): string {
  const cleanPrenom = normalizeAnswerText(prenom)
    .replace(/[^a-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 8) || 'ELEVE';
  const cleanClasse = classe.toUpperCase();
  const existingSet = new Set(existingCodes.map((c) => c.trim().toUpperCase()));

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const digits = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `${cleanPrenom}-${cleanClasse}-${digits}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }
  return `${cleanPrenom}-${cleanClasse}-${Date.now().toString().slice(-4)}`;
}

export function buildParentShareMessage(prenom: string, codeEleve: string): string {
  return `Bonjour ! Voici le Code Secret INFORMATIQUE COLLÈGE (${PROF_NAME}) de ${prenom} pour accéder à l'Espace Parent : ${codeEleve}`;
}

export function buildParentWhatsAppProfUrl(student: Student): string {
  const message = `Bonjour ${PROF_NAME}, je suis le parent de l'élève ${student.prenom} ${student.nom} (${student.classe} - ${student.groupe}) sur INFORMATIQUE COLLÈGE.`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function verifyParentChildLink(params: {
  codeEcoleInput: string;
  codeEleveInput: string;
  students: Student[];
  schools: School[];
}): { ok: boolean; student?: Student; codeEcole?: string; error?: string } {
  const matchedSchool = verifySchoolCode(params.codeEcoleInput, params.schools);
  if (!matchedSchool) {
    return { ok: false, error: 'Code incorrect, demande le code à ton Prof Mahfoud Mustapha' };
  }
  const cleanCodeEleve = (params.codeEleveInput || '').trim().toUpperCase();
  if (!cleanCodeEleve) {
    return { ok: false, error: 'Code incorrect, demande le code à ton Prof Mahfoud Mustapha' };
  }

  const matchedStudent = params.students.find(
    (s) => (s.codeEleve || '').trim().toUpperCase() === cleanCodeEleve
  );
  if (!matchedStudent) {
    return { ok: false, error: 'Code incorrect, demande le code à ton Prof Mahfoud Mustapha' };
  }

  return {
    ok: true,
    student: matchedStudent,
    codeEcole: matchedSchool.codeEcole,
  };
}

export function getParentScopedChildData(params: {
  eleveId: string;
  students: Student[];
  results: Result[];
}): {
  child: Student | null;
  results: Result[];
} {
  const child = params.students.find((s) => s.id === params.eleveId) ?? null;
  if (!child) {
    return { child: null, results: [] };
  }
  return {
    child,
    results: params.results.filter((r) => r.studentId === child.id),
  };
}

export interface CollegeLevelInfo {
  nom: string;
  emoji: string;
  nextThreshold: number | null;
  pointsToNext: number;
  progressPercent: number;
}

export function getCollegeLevel(points: number): CollegeLevelInfo {
  const pts = Math.max(0, Number(points) || 0);
  if (pts <= 50) {
    return {
      nom: 'Apprenti',
      emoji: '🌱',
      nextThreshold: 51,
      pointsToNext: 51 - pts,
      progressPercent: Math.min(100, Math.round((pts / 51) * 100)),
    };
  }
  if (pts <= 150) {
    return {
      nom: 'Informaticien',
      emoji: '💻',
      nextThreshold: 151,
      pointsToNext: 151 - pts,
      progressPercent: Math.min(100, Math.round(((pts - 50) / 101) * 100)),
    };
  }
  if (pts <= 300) {
    return {
      nom: 'Super Informaticien',
      emoji: '🚀',
      nextThreshold: 301,
      pointsToNext: 301 - pts,
      progressPercent: Math.min(100, Math.round(((pts - 150) / 151) * 100)),
    };
  }
  return {
    nom: 'Maître Informaticien',
    emoji: '👑',
    nextThreshold: null,
    pointsToNext: 0,
    progressPercent: 100,
  };
}

export function filterVisibleLessonsForStudent(lessons: Lesson[]): Lesson[] {
  return lessons.filter((l) => l.masquee !== true);
}

export function filterLessonsForStudent(
  lessons: Lesson[],
  student: Student,
  schoolCode?: string
): Lesson[] {
  const studentSchool = normalizeSchoolCode(student.codeEcole || schoolCode);
  const studentGroupLetter = student.groupe === 'Groupe B' ? 'B' : 'A';
  return lessons.filter((l) => {
    if (l.masquee === true) return false;
    const lessonClasse = normalizeClassValue(l.classe || l.niveau);
    if (lessonClasse !== student.classe) return false;
    const lessonGroup = l.groupe || 'Tous';
    if (lessonGroup !== 'Tous' && lessonGroup !== studentGroupLetter) return false;
    const lessonSchool = normalizeSchoolCode(l.codeEcole);
    if (studentSchool && lessonSchool && lessonSchool !== studentSchool) return false;
    return true;
  });
}

export function getLessonsWithRecherche(lessons: Lesson[]): Lesson[] {
  return lessons.filter((l) => Boolean(l.recherche_URL && l.recherche_URL.trim().length > 0));
}

export function filterRecherchesForStudent(
  lessons: Lesson[],
  student: Student,
  schoolCode?: string
): Lesson[] {
  return getLessonsWithRecherche(filterLessonsForStudent(lessons, student, schoolCode));
}

export function filterValidatedStudentsForProf(
  students: Student[],
  filters: {
    searchQuery: string;
    classe: 'Toutes' | NiveauClasse;
    groupe: 'Tous' | GroupeClasse;
    photoFilter?: PhotoFilter;
  }
): Student[] {
  const q = normalizeAnswerText(filters.searchQuery);
  const photoMode = filters.photoFilter ?? 'tous';

  return students.filter((st) => {
    if (filters.classe !== 'Toutes' && st.classe !== filters.classe) return false;
    if (filters.groupe !== 'Tous' && st.groupe !== filters.groupe) return false;
    if (photoMode === 'avec_photo' && !hasStudentPhoto(st)) return false;
    if (photoMode === 'sans_photo' && hasStudentPhoto(st)) return false;

    if (q) {
      const hay = normalizeAnswerText(
        `${st.nom} ${st.prenom} ${st.nomArabe ?? ''} ${st.prenomArabe ?? ''} ${st.classe} ${st.groupe} ${st.codeEleve ?? ''}`
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterResultsForProf(
  results: Result[],
  students: Student[],
  classe: 'Toutes' | NiveauClasse,
  groupe: 'Tous' | GroupeClasse,
  typeFilter: 'tous' | 'evaluation' | 'exercice'
): Result[] {
  return results.filter((r) => {
    if (typeFilter !== 'tous' && (r.type ?? 'exercice') !== typeFilter) return false;
    const st = students.find((s) => s.id === r.studentId);
    const rClasse = r.classe ?? st?.classe;
    const rGroupe = r.groupe ?? st?.groupe;
    if (classe !== 'Toutes' && rClasse !== classe) return false;
    if (groupe !== 'Tous' && rGroupe !== groupe) return false;
    return true;
  });
}

export function computeDashboardStats(students: Student[], results: Result[]): {
  totalEleves: number;
  totalAvecPhoto: number;
  totalSansPhoto: number;
  moyenneScores: number;
  avgByStudent: Record<string, number>;
} {
  const totalEleves = students.length;
  const totalAvecPhoto = students.filter((s) => hasStudentPhoto(s)).length;
  const totalSansPhoto = totalEleves - totalAvecPhoto;

  const avgByStudent: Record<string, number> = {};
  for (const st of students) {
    const mine = results.filter((r) => r.studentId === st.id);
    if (mine.length > 0) {
      const sum = mine.reduce((acc, r) => acc + (Number(r.score) || 0), 0);
      avgByStudent[st.id] = Math.round((sum / mine.length) * 10) / 10;
    } else {
      avgByStudent[st.id] = 0;
    }
  }

  const moyenneScores =
    results.length > 0
      ? Math.round(
          (results.reduce((acc, r) => acc + (Number(r.score) || 0), 0) / results.length) * 10
        ) / 10
      : 0;

  return {
    totalEleves,
    totalAvecPhoto,
    totalSansPhoto,
    moyenneScores,
    avgByStudent,
  };
}

export function isAnswerCorrect(question: ExerciseQuestion, answer: string): boolean {
  const expected = normalizeAnswerText(question.bonneReponse);
  const actual = normalizeAnswerText(answer);
  if (!expected || !actual) return false;
  return actual === expected;
}

export function evaluateQuiz(
  questions: ExerciseQuestion[],
  answers: Record<string, string>
): {
  scoreSur20: number;
  correctCount: number;
  totalQuestions: number;
  earnedXp: number;
  medalEmoji: string;
  medalLabel: string;
  unlockedBadgeIds: string[];
} {
  const totalQuestions = questions.length;
  if (totalQuestions === 0) {
    return {
      scoreSur20: 0,
      correctCount: 0,
      totalQuestions: 0,
      earnedXp: 0,
      medalEmoji: '💪',
      medalLabel: 'Continue tes efforts !',
      unlockedBadgeIds: [],
    };
  }

  const totalPoints = questions.reduce((sum, q) => sum + (Number(q.points) || 1), 0);
  let earnedPoints = 0;
  let correctCount = 0;

  for (const q of questions) {
    if (isAnswerCorrect(q, answers[q.id] ?? '')) {
      earnedPoints += Number(q.points) || 1;
      correctCount += 1;
    }
  }

  const scoreSur20 =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 20 * 10) / 10 : 0;

  const earnedXp = Math.max(5, Math.round(scoreSur20 * 2));
  const unlockedBadgeIds: string[] = ['premier_pas'];
  if (scoreSur20 >= 16) unlockedBadgeIds.push('expert_word');
  if (scoreSur20 >= 20) unlockedBadgeIds.push('sans_faute');

  let medalEmoji = '💪';
  let medalLabel = 'Bon entraînement, continue !';
  if (scoreSur20 >= 16) {
    medalEmoji = '🥇';
    medalLabel = 'Excellent travail ! Médaille d’Or';
  } else if (scoreSur20 >= 12) {
    medalEmoji = '🥈';
    medalLabel = 'Très bien ! Médaille d’Argent';
  } else if (scoreSur20 >= 8) {
    medalEmoji = '🥉';
    medalLabel = 'Bien joué ! Médaille de Bronze';
  }

  return {
    scoreSur20,
    correctCount,
    totalQuestions,
    earnedXp,
    medalEmoji,
    medalLabel,
    unlockedBadgeIds,
  };
}

export function normalizeQuestionPointsTo20(questions: ExerciseQuestion[]): ExerciseQuestion[] {
  if (questions.length === 0) return [];
  const perQ = Math.round((20 / questions.length) * 10) / 10;
  return questions.map((q, idx) => {
    if (idx === questions.length - 1) {
      const prevSum = perQ * (questions.length - 1);
      const last = Math.max(0.5, Math.round((20 - prevSum) * 10) / 10);
      return { ...q, points: last };
    }
    return { ...q, points: perQ };
  });
}

export function buildGeminiQuizPrompt(
  lessonTitle: string,
  niveau: NiveauClasse,
  count: number,
  type: 'exercice' | 'evaluation',
  matiere: string
): string {
  const kindLabel = type === 'evaluation' ? "d'évaluation notée sur 20" : "d'entraînement";
  return `Tu es ${PROF_NAME}, professeur d'informatique au collège au Maroc. Réponds UNIQUEMENT en JSON valide, sans \`\`\`, sans texte avant ou après. Format exact : {"questions": [{"question": "...", "options": ["A", "B", "C", "D"], "bonneReponse": 0, "explication": "..."}]}. Crée exactement ${count} questions ${kindLabel} en français adaptées au niveau ${niveau} (${formatAnneeCollege(niveau)}) pour la matière ${matiere} sur la leçon "${lessonTitle}".`;
}

export function mapGeminiQuestionsToExerciseQuestions(rawList: unknown[]): ExerciseQuestion[] {
  const formatted: ExerciseQuestion[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const qText = typeof obj.question === 'string' ? obj.question.trim() : '';
    if (!qText) continue;

    const rawOptions = Array.isArray(obj.options)
      ? obj.options
      : Array.isArray(obj.choix)
        ? obj.choix
        : [];
    const choix = rawOptions
      .map((o) => String(o ?? '').trim())
      .filter(Boolean)
      .slice(0, 4);

    let bonneReponse = '';
    if (typeof obj.bonneReponse === 'number' && choix[obj.bonneReponse]) {
      bonneReponse = choix[obj.bonneReponse];
    } else if (typeof obj.bonneReponse === 'string' && obj.bonneReponse.trim()) {
      bonneReponse = obj.bonneReponse.trim();
    } else if (choix[0]) {
      bonneReponse = choix[0];
    }

    const type: QuestionType =
      choix.length === 2 &&
      choix.every((c) => ['vrai', 'faux'].includes(normalizeAnswerText(c)))
        ? 'Vrai/Faux'
        : choix.length >= 2
          ? 'QCM'
          : 'Compléter';

    formatted.push({
      id: generateUid('q'),
      question: qText,
      type,
      choix: type === 'Vrai/Faux' ? ['Vrai', 'Faux'] : choix,
      bonneReponse: bonneReponse || (type === 'Vrai/Faux' ? 'Vrai' : 'Réponse'),
      explication:
        typeof obj.explication === 'string' && obj.explication.trim()
          ? obj.explication.trim()
          : `La bonne réponse est « ${bonneReponse} ».`,
      points: 2,
    });
  }
  return normalizeQuestionPointsTo20(formatted);
}

export function validateProfCodeChange(params: {
  currentInput: string;
  expectedCode: string;
  newCode: string;
  confirmCode: string;
}): { ok: boolean; nextCode?: string; error?: string } {
  if (params.currentInput.trim() !== params.expectedCode.trim()) {
    return { ok: false, error: 'Le code actuel est incorrect.' };
  }
  const cleanNew = params.newCode.trim();
  if (cleanNew.length < 4) {
    return { ok: false, error: 'Le nouveau code doit contenir au moins 4 caractères.' };
  }
  if (cleanNew !== params.confirmCode.trim()) {
    return { ok: false, error: 'Les deux nouveaux codes ne correspondent pas.' };
  }
  return { ok: true, nextCode: cleanNew };
}

export function validateRechercheUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Colle un lien commençant par https:// ou http://.' };
  }
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
  const candidate = hasScheme
    ? trimmed
    : /^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, error: 'Seuls les liens https:// ou http:// sont acceptés.' };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, error: 'Lien invalide. Vérifie que le lien commence bien par https://' };
  }
}

export function resolveRechercheLink(rawUrl: string): {
  kind: 'youtube' | 'drive' | 'web';
  embedUrl: string;
  originalUrl: string;
  providerLabel: string;
} {
  const clean = (rawUrl || '').trim();
  // YouTube
  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
      originalUrl: clean,
      providerLabel: 'YouTube',
    };
  }
  // Google Drive
  const driveMatch = clean.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
  if (driveMatch) {
    return {
      kind: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      originalUrl: clean,
      providerLabel: 'Google Drive',
    };
  }
  return {
    kind: 'web',
    embedUrl: clean,
    originalUrl: clean,
    providerLabel: 'Site Web',
  };
}
