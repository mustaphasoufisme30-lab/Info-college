import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLASSES,
  EXCEL_ONLINE_URL,
  MATIERES,
  PROF_NAME,
  SITE_NAME,
  WORD_ONLINE_URL,
  computeDashboardStats,
  evaluateQuiz,
  filterRecherchesForStudent,
  filterValidatedStudentsForProf,
  generateStudentCode,
  getCollegeLevel,
  getLessonsWithRecherche,
  hasStudentPhoto,
  resolveRechercheLink,
  validateProfCodeChange,
  validateRechercheUrl,
  verifyParentChildLink,
} from './collegeLogic.ts';
import { getContenuPourEleve } from './studentFilter.ts';
import type { ExerciseQuestion, Lesson, Result, School, Student } from '../types.ts';

const MOCK_SCHOOLS: School[] = [
  {
    id: 'sch_1',
    nomEcole: 'Collège Al Amal',
    codeEcole: 'INFOCOLLEGE-2026',
    codeProf: '1234',
  },
];

const MOCK_STUDENTS: Student[] = [
  {
    id: 'stu_1',
    nom: 'BENALI',
    prenom: 'AYA',
    nomArabe: 'بنعلي',
    prenomArabe: 'آية',
    classe: '1APIC',
    groupe: 'Groupe A',
    codeEcole: 'INFOCOLLEGE-2026',
    codeEleve: 'AYA-1APIC-1234',
    avatar: 'fille',
    photo_URL: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    points: 80,
    badges: ['premier_pas'],
    derniereActivite: '2026-05-01T10:00:00.000Z',
  },
  {
    id: 'stu_2',
    nom: 'EL AMRANI',
    prenom: 'YOUSSEF',
    classe: '2APIC',
    groupe: 'Groupe B',
    codeEcole: 'INFOCOLLEGE-2026',
    codeEleve: 'YOUSSEF-2APIC-5678',
    avatar: 'garcon',
    photo_URL: '',
    points: 220,
    badges: ['premier_pas', 'expert_word'],
    derniereActivite: '2026-05-02T10:00:00.000Z',
  },
  {
    id: 'stu_3',
    nom: 'TAZI',
    prenom: 'SALMA',
    classe: '3APIC',
    groupe: 'Groupe A',
    codeEcole: 'INFOCOLLEGE-2026',
    codeEleve: 'SALMA-3APIC-9012',
    avatar: 'fille',
    points: 340,
    badges: ['premier_pas', 'expert_word', 'sans_faute'],
    derniereActivite: '2026-05-03T10:00:00.000Z',
  },
];

test('branding, levels, subjects, and Office Online URLs match INFORMATIQUE COLLÈGE spec', () => {
  assert.equal(SITE_NAME, 'INFORMATIQUE COLLÈGE');
  assert.equal(PROF_NAME, 'Prof Mahfoud Mustapha');
  assert.deepEqual(CLASSES, ['1APIC', '2APIC', '3APIC']);
  assert.deepEqual(MATIERES, ['Microsoft Word', 'Microsoft Excel']);
  assert.equal(WORD_ONLINE_URL, 'https://www.microsoft365.com/launch/word');
  assert.equal(EXCEL_ONLINE_URL, 'https://www.microsoft365.com/launch/excel');
});

test('filterValidatedStudentsForProf supports Tous / Avec photo / Sans photo + 1APIC/2APIC/3APIC', () => {
  assert.equal(hasStudentPhoto(MOCK_STUDENTS[0]), true);
  assert.equal(hasStudentPhoto(MOCK_STUDENTS[1]), false);
  assert.equal(hasStudentPhoto(MOCK_STUDENTS[2]), false);

  const all = filterValidatedStudentsForProf(MOCK_STUDENTS, {
    searchQuery: '',
    classe: 'Toutes',
    groupe: 'Tous',
    photoFilter: 'tous',
  });
  assert.equal(all.length, 3);

  const withPhoto = filterValidatedStudentsForProf(MOCK_STUDENTS, {
    searchQuery: '',
    classe: 'Toutes',
    groupe: 'Tous',
    photoFilter: 'avec_photo',
  });
  assert.deepEqual(
    withPhoto.map((s) => s.id),
    ['stu_1']
  );

  const withoutPhoto = filterValidatedStudentsForProf(MOCK_STUDENTS, {
    searchQuery: '',
    classe: 'Toutes',
    groupe: 'Tous',
    photoFilter: 'sans_photo',
  });
  assert.deepEqual(
    withoutPhoto.map((s) => s.id),
    ['stu_2', 'stu_3']
  );

  const byLevel = filterValidatedStudentsForProf(MOCK_STUDENTS, {
    searchQuery: '',
    classe: '3APIC',
    groupe: 'Tous',
    photoFilter: 'tous',
  });
  assert.deepEqual(
    byLevel.map((s) => s.id),
    ['stu_3']
  );
});

test('computeDashboardStats counts totalAvecPhoto, totalSansPhoto, and average scores', () => {
  const results: Result[] = [
    { id: 'r1', studentId: 'stu_1', lessonId: 'l1', type: 'exercice', score: 16, date: '2026-05-01' },
    { id: 'r2', studentId: 'stu_1', lessonId: 'l2', type: 'evaluation', score: 20, date: '2026-05-02' },
    { id: 'r3', studentId: 'stu_2', lessonId: 'l1', type: 'exercice', score: 12, date: '2026-05-02' },
  ];
  const stats = computeDashboardStats(MOCK_STUDENTS, results);
  assert.equal(stats.totalEleves, 3);
  assert.equal(stats.totalAvecPhoto, 1);
  assert.equal(stats.totalSansPhoto, 2);
  assert.equal(stats.moyenneScores, 16);
  assert.equal(stats.avgByStudent['stu_1'], 18);
  assert.equal(stats.avgByStudent['stu_2'], 12);
  assert.equal(stats.avgByStudent['stu_3'], 0);
});

test('getContenuPourEleve strictly isolates lessons by 1APIC/2APIC/3APIC and group', () => {
  const lessons: Lesson[] = [
    {
      id: 'l1',
      titre: 'Mise en forme Word',
      classe: '1APIC',
      niveau: '1APIC',
      matiere: 'Microsoft Word',
      groupe: 'Tous',
      codeEcole: 'INFOCOLLEGE-2026',
      resume: '',
      contenu: '',
      statut: 'publie',
      createdAt: '2026-05-01',
    },
    {
      id: 'l2',
      titre: 'Formules Excel',
      classe: '1APIC',
      niveau: '1APIC',
      matiere: 'Microsoft Excel',
      groupe: 'B',
      codeEcole: 'INFOCOLLEGE-2026',
      resume: '',
      contenu: '',
      statut: 'publie',
      createdAt: '2026-05-02',
    },
    {
      id: 'l3',
      titre: 'Tableaux croisés Excel',
      classe: '2APIC',
      niveau: '2APIC',
      matiere: 'Microsoft Excel',
      groupe: 'Tous',
      codeEcole: 'INFOCOLLEGE-2026',
      resume: '',
      contenu: '',
      statut: 'publie',
      createdAt: '2026-05-03',
    },
  ];

  const forAya = getContenuPourEleve(MOCK_STUDENTS[0], lessons, 'INFOCOLLEGE-2026');
  assert.deepEqual(
    forAya.map((l) => l.id),
    ['l1']
  );

  const forYoussef = getContenuPourEleve(MOCK_STUDENTS[1], lessons, 'INFOCOLLEGE-2026');
  assert.deepEqual(
    forYoussef.map((l) => l.id),
    ['l3']
  );
});

test('evaluateQuiz scores answers accurately out of 20 and unlocks badges', () => {
  const questions: ExerciseQuestion[] = [
    {
      id: 'q1',
      question: 'Quel logiciel sert à créer un tableur ?',
      type: 'QCM',
      choix: ['Microsoft Word', 'Microsoft Excel'],
      bonneReponse: 'Microsoft Excel',
      explication: 'Excel est un tableur.',
      points: 10,
    },
    {
      id: 'q2',
      question: 'Microsoft Word permet de rédiger un texte.',
      type: 'Vrai/Faux',
      choix: ['Vrai', 'Faux'],
      bonneReponse: 'Vrai',
      explication: 'Word est un traitement de texte.',
      points: 10,
    },
  ];

  const perfect = evaluateQuiz(questions, { q1: 'Microsoft Excel', q2: 'Vrai' });
  assert.equal(perfect.scoreSur20, 20);
  assert.equal(perfect.correctCount, 2);
  assert.ok(perfect.unlockedBadgeIds.includes('sans_faute'));

  const half = evaluateQuiz(questions, { q1: 'Microsoft Word', q2: 'Vrai' });
  assert.equal(half.scoreSur20, 10);
  assert.equal(half.correctCount, 1);
});

test('generateStudentCode, verifyParentChildLink, getCollegeLevel, resolveRechercheLink, validateProfCodeChange', () => {
  const code = generateStudentCode('Aya', '1APIC', ['AYA-1APIC-1234']);
  assert.match(code, /^AYA-1APIC-\d{4}$/);
  assert.notEqual(code, 'AYA-1APIC-1234');

  const validParent = verifyParentChildLink({
    codeEcoleInput: 'infocollege-2026',
    codeEleveInput: 'aya-1apic-1234',
    students: MOCK_STUDENTS,
    schools: MOCK_SCHOOLS,
  });
  assert.equal(validParent.ok, true);
  assert.equal(validParent.student?.id, 'stu_1');

  const invalidParent = verifyParentChildLink({
    codeEcoleInput: 'WRONG',
    codeEleveInput: 'AYA-1APIC-1234',
    students: MOCK_STUDENTS,
    schools: MOCK_SCHOOLS,
  });
  assert.equal(invalidParent.ok, false);

  assert.equal(getCollegeLevel(10).nom, 'Apprenti');
  assert.equal(getCollegeLevel(80).nom, 'Informaticien');
  assert.equal(getCollegeLevel(220).nom, 'Super Informaticien');
  assert.equal(getCollegeLevel(350).nom, 'Maître Informaticien');

  const yt = resolveRechercheLink('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(yt.kind, 'youtube');
  assert.equal(yt.embedUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');

  const pinOk = validateProfCodeChange({
    currentInput: '1234',
    expectedCode: '1234',
    newCode: '5678',
    confirmCode: '5678',
  });
  assert.equal(pinOk.ok, true);
  assert.equal(pinOk.nextCode, '5678');
});

test('validateRechercheUrl, getLessonsWithRecherche, and filterRecherchesForStudent', () => {
  const bare = validateRechercheUrl('www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(bare.ok, true);
  if (bare.ok) {
    assert.equal(bare.url, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  }

  const badScheme = validateRechercheUrl('javascript:alert(1)');
  assert.equal(badScheme.ok, false);

  const sampleLessons: Lesson[] = [
    {
      id: 'l_rec_1',
      titre: 'Mise en page',
      classe: '1APIC',
      niveau: '1APIC',
      groupe: 'A',
      codeEcole: 'INFOCOLLEGE-2026',
      resume: '',
      contenu: '',
      recherche_URL: 'https://fr.wikipedia.org/wiki/Microsoft_Word',
      masquee: false,
      statut: 'publie',
      createdAt: '2026-01-01',
    },
    {
      id: 'l_rec_2',
      titre: 'Formules Excel',
      classe: '2APIC',
      niveau: '2APIC',
      groupe: 'Tous',
      codeEcole: 'INFOCOLLEGE-2026',
      resume: '',
      contenu: '',
      recherche_URL: 'https://youtu.be/dQw4w9WgXcQ',
      masquee: false,
      statut: 'publie',
      createdAt: '2026-01-02',
    },
    {
      id: 'l_no_rec',
      titre: 'Sans recherche',
      classe: '1APIC',
      niveau: '1APIC',
      groupe: 'Tous',
      codeEcole: 'INFOCOLLEGE-2026',
      resume: '',
      contenu: '',
      recherche_URL: '',
      masquee: false,
      statut: 'publie',
      createdAt: '2026-01-03',
    },
  ];

  const allRech = getLessonsWithRecherche(sampleLessons);
  assert.deepEqual(
    allRech.map((l) => l.id),
    ['l_rec_1', 'l_rec_2']
  );

  // MOCK_STUDENTS[0] is 1APIC Groupe A
  const forStudent1 = filterRecherchesForStudent(sampleLessons, MOCK_STUDENTS[0], 'INFOCOLLEGE-2026');
  assert.deepEqual(
    forStudent1.map((l) => l.id),
    ['l_rec_1']
  );

  // MOCK_STUDENTS[1] is 2APIC Groupe B
  const forStudent2 = filterRecherchesForStudent(sampleLessons, MOCK_STUDENTS[1], 'INFOCOLLEGE-2026');
  assert.deepEqual(
    forStudent2.map((l) => l.id),
    ['l_rec_2']
  );
});
