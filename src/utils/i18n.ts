import type { ExerciseQuestion, Lesson, MatiereType, NiveauClasse, TargetGroupe } from '../types';

export type AppLanguage = 'ar' | 'fr' | 'en';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  nativeName: string;
  flag: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'ar', label: 'AR', nativeName: 'العربية', flag: '🇲🇦' },
  { code: 'fr', label: 'FR', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'EN', nativeName: 'English', flag: '🇬🇧' },
];

export interface TranslationPack {
  loadingSchool: string;
  footerSchoolFallback: string;
  footerCopyright: string;
  navAccueil: string;
  navWord: string;
  navWordMobile: string;
  navExcel: string;
  navExcelMobile: string;
  navLecons: string;
  navLeconsMobile: string;
  navProfil: string;
  navProfilMobile: string;
  logout: string;
  modeProf: string;
  espaceProf: string;
  espaceParent: string;

  // Identification
  idTopSubtitle: string;
  idWelcomeBadge: string;
  idHeroTitle: string;
  idHeroBodyPrefix: string;
  idHeroBodyCode: string;
  idHeroBodySuffix: string;
  idFeatureLevels: string;
  idFeatureWordExcel: string;
  idFeaturePdf: string;
  idPendingSent: string;
  idPendingTitle: string;
  idPendingWait: string;
  idPendingReset: string;
  idFormTitle: string;
  idFormSubtitle: string;
  idChooseLangLabel: string;
  idSchoolCodeLabel: string;
  idLastNameFrLabel: string;
  idFirstNameFrLabel: string;
  idFrenchNameHint: string;
  idFrenchNameRequiredError: string;
  idFirstNameArLabel: string;
  idLastNameArLabel: string;
  idClassLabel: string;
  idGroupLabel: string;
  idAvatarLabel: string;
  idPhotoLabel: string;
  idPhotoAddBtn: string;
  idPhotoChangeBtn: string;
  idPhotoRemoveBtn: string;
  idPhotoHint: string;
  idGirl: string;
  idBoy: string;
  idSubmitBtn: string;
  idSubmittingBtn: string;
  idQuickLoginTitle: string;
  idQuickLoginSubtitle: string;
  idQuickLoginLastName: string;
  idFirstNameLabel: string;
  idQuickLoginBtn: string;
  idQuickLoginChecking: string;
  idParentBoxTitle: string;
  idParentBoxSubtitle: string;
  idParentBoxBtn: string;

  // Home
  homeDefaultSchool: string;
  homeWelcomeStudent: (prenom: string, emoji: string) => string;
  homeWelcomeGuest: string;
  homeSubtitle: string;
  homeBtnLessons: string;
  homeBtnWord: string;
  homeBtnExcel: string;
  homeCurrentLevel: string;
  homePointsLabel: string;
  homePointsToNext: (pts: number) => string;
  homeMaxLevel: string;
  homeMyBadges: string;
  homeSeeCollection: string;
  homeStudentLessons: (classe: string, groupe: string) => string;
  homeLatestLessons: string;
  homeSeeAll: string;
  homeNoLessons: string;
  homeNoLessonsSub: string;
  homeLessonMeta: string;
  homeRecherchesTitle: string;
  homeRecherchesSub: string;
  homeOfficeToolsTitle: string;
  homeOfficeToolsSub: string;

  // Word & Excel Online
  wordPageTitle: string;
  wordCardTitle: string;
  wordCardDesc: string;
  wordOpenHereBtn: string;
  excelPageTitle: string;
  excelCardTitle: string;
  excelCardDesc: string;
  excelOpenHereBtn: string;
  officeFullscreenBtn: string;
  officeExitFullscreenBtn: string;
  officeCloseBtn: string;
  officeFallbackNotice: string;
  officeOpenNewTabBtn: string;

  // Lessons
  lessonsPageTitle: string;
  lessonsPageSubProf: string;
  lessonsPageSubStudent: (classe: string, groupe: string) => string;
  lessonsAddRecherche: string;
  lessonsCreateLesson: string;
  lessonsViewByClass: string;
  lessonsFilterByMatiere: string;
  lessonsAllMatieres: string;
  lessonsGroupFilter: string;
  lessonsAllGroups: string;
  lessonsAllClasses: string;
  lessonsSearchPlaceholderProf: string;
  lessonsSearchPlaceholderStudent: (classe: string) => string;
  lessonsRecherchesTitle: string;
  lessonsViewBtn: string;
  lessonsEditBtn: string;
  lessonsDeleteBtn: string;
  lessonsShowBtn: string;
  lessonsHideBtn: string;
  lessonsHiddenBadge: string;
  lessonsBackToLessons: string;
  lessonsDeleteThisLesson: string;
  lessonsTabResume: string;
  lessonsTabExercise: string;
  lessonsTabEvaluation: string;
  lessonsTabRecherche: string;
  lessonsEmptySearch: string;
  lessonsEmptyTitle: string;
  lessonsEmptySubProf: string;
  lessonsEmptySubStudent: string;
  lessonsNumberLabel: (n: number) => string;
  lessonsPublished: string;
  lessonsDraft: string;
  lessonsReadyExercise: string;
  lessonsReadyEval: string;
  lessonsReadyRecherche: string;
  lessonsSeeRecherche: string;

  // Resume
  resumeTitle: string;
  resumeSubtitle: (niveau: string, isPublie: boolean) => string;
  resumeDownloadBtn: string;
  resumeDownloadingBtn: string;
  resumeEditBtn: string;
  resumeWriteBtn: string;
  resumeDeleteBtn: string;
  resumeEmptyTitle: string;
  resumeEmptySubProf: string;
  resumeEmptySubStudent: string;
  resumeOpenFileBtn: string;

  // Recherche
  rechercheNoneTitle: string;
  rechercheNoneProf: string;
  rechercheNoneStudent: string;
  rechercheLoadingVideo: (provider: string) => string;
  rechercheBlockedMsg: string;
  rechercheOpenExternal: string;

  // Quiz
  quizNotReadyEval: string;
  quizNotReadyEx: string;
  quizNotReadySub: string;
  quizAlreadyDoneEval: string;
  quizAlreadyDoneEx: string;
  quizYourGrade: (score: number) => string;
  quizDoneOn: (date: string) => string;
  quizDownloadEvalPdf: string;
  quizEvalHeader: string;
  quizExHeader: string;
  quizVerifiedCount: (done: number, total: number) => string;
  quizDownloadPdf: string;
  quizLiveScore: string;
  quizPointsScale: (pts: number) => string;
  quizAnswerPlaceholder: string;
  quizCheckAnswer: string;
  quizCorrectMsg: (pts: number) => string;
  quizWrongMsg: (answer: string) => string;
  quizFinishSeeResult: string;
  quizFinishCalculate: string;
  quizSummaryLine: (correct: number, total: number, xp: number) => string;
  quizAddedToProfile: string;

  // Profile
  profileNotConnected: string;
  profileOpenIdentification: string;

  // Parent
  parentNotFound: string;
  parentBackHome: string;
  parentSpaceBadge: string;

  // Prof
  profValidatedStudentsTitle: string;
  profFoundCount: (n: number) => string;
  profValidatedCount: (n: number) => string;
  profSearchStudentPlaceholder: string;
  profAllClasses: string;
  profAllGroups: string;
  profClearFilterBtn: string;
  profNoStudentFound: string;
  profFilterPhotoAll: string;
  profFilterPhotoWith: string;
  profFilterPhotoWithout: string;
  profRecherchesTab: string;
  profRecherchesTitle: string;
  profRecherchesSub: string;
  profRecherchesEmpty: string;
}

const FR: TranslationPack = {
  loadingSchool: 'Connexion à INFORMATIQUE COLLÈGE en cours…',
  footerSchoolFallback: 'Prof Mahfoud Mustapha · 1APIC / 2APIC / 3APIC',
  footerCopyright: '© INFORMATIQUE COLLÈGE · Prof Mahfoud Mustapha',
  navAccueil: 'Accueil',
  navWord: 'Word en ligne',
  navWordMobile: 'Word',
  navExcel: 'Excel en ligne',
  navExcelMobile: 'Excel',
  navLecons: 'Mes Leçons',
  navLeconsMobile: 'Leçons',
  navProfil: 'Profil',
  navProfilMobile: 'Profil',
  logout: 'Déconnexion',
  modeProf: 'Mode Prof',
  espaceProf: 'Espace Prof',
  espaceParent: 'Espace Parent',

  idTopSubtitle: 'Collège · 1APIC / 2APIC / 3APIC · Prof Mahfoud Mustapha',
  idWelcomeBadge: '💻 Bienvenue sur INFORMATIQUE COLLÈGE',
  idHeroTitle: 'Apprends Word, Excel et l’informatique au collège !',
  idHeroBodyPrefix: 'Demande le ',
  idHeroBodyCode: 'Code École',
  idHeroBodySuffix:
    ' à Prof Mahfoud Mustapha, inscris-toi en 1APIC, 2APIC ou 3APIC et accède à tes leçons, Word en ligne et Excel en ligne.',
  idFeatureLevels: '🎒 1APIC · 2APIC · 3APIC',
  idFeatureWordExcel: '📘 Word & 📊 Excel en ligne',
  idFeaturePdf: '📄 Résumés & Quiz PDF',
  idPendingSent: 'Demande envoyée !',
  idPendingTitle: 'En attente de validation du Prof',
  idPendingWait:
    'Dès que Prof Mahfoud Mustapha clique sur « Accepter », tu entreras automatiquement !',
  idPendingReset: 'Modifier ma demande / Changer d’élève',
  idFormTitle: 'Je m’identifie',
  idFormSubtitle: 'Remplis tes informations pour rejoindre ta classe.',
  idChooseLangLabel: '🌐 Choisis ta langue d’abord',
  idSchoolCodeLabel: '🔑 Code École (donné par Prof Mahfoud Mustapha)',
  idLastNameFrLabel: 'Nom en français (MAJUSCULES) *',
  idFirstNameFrLabel: 'Prénom en français (MAJUSCULES) *',
  idFrenchNameHint: 'Obligatoire en lettres françaises pour la liste officielle de la classe.',
  idFrenchNameRequiredError:
    'Entre obligatoirement ton Nom et ton Prénom en lettres françaises (MAJUSCULES).',
  idFirstNameArLabel: 'الاسم الشخصي بالعربية (اختياري)',
  idLastNameArLabel: 'الاسم العائلي بالعربية (اختياري)',
  idClassLabel: '🎒 Niveau (1APIC / 2APIC / 3APIC)',
  idGroupLabel: '👥 Groupe',
  idAvatarLabel: '🧑 Avatar',
  idPhotoLabel: '📸 Photo de profil ronde (optionnel)',
  idPhotoAddBtn: 'Ajouter ma photo',
  idPhotoChangeBtn: 'Changer la photo',
  idPhotoRemoveBtn: 'Retirer',
  idPhotoHint: 'Format rond, compressé automatiquement.',
  idGirl: 'Fille',
  idBoy: 'Garçon',
  idSubmitBtn: 'Envoyer ma demande à Prof Mahfoud Mustapha',
  idSubmittingBtn: 'Envoi en cours…',
  idQuickLoginTitle: 'Déjà validé ? Connexion rapide',
  idQuickLoginSubtitle: 'Si Prof Mahfoud Mustapha a déjà validé ton compte, connecte-toi ici :',
  idQuickLoginLastName: 'Nom',
  idFirstNameLabel: 'Prénom',
  idQuickLoginBtn: 'Me connecter maintenant',
  idQuickLoginChecking: 'Vérification…',
  idParentBoxTitle: '👨‍👩‍👧 Vous êtes Parent d’élève ?',
  idParentBoxSubtitle: 'Suivez les notes et les progrès de votre enfant avec son Code Élève.',
  idParentBoxBtn: 'Ouvrir Espace Parent',

  homeDefaultSchool: '🏫 INFORMATIQUE COLLÈGE · Prof Mahfoud Mustapha',
  homeWelcomeStudent: (prenom, emoji) => `Bonjour ${prenom} ! ${emoji}`,
  homeWelcomeGuest: 'Bienvenue sur INFORMATIQUE COLLÈGE 💻',
  homeSubtitle:
    'Pratique Microsoft Word et Microsoft Excel directement en ligne, révise les leçons de Prof Mahfoud Mustapha et télécharge tes fiches en PDF.',
  homeBtnLessons: 'Mes Leçons',
  homeBtnWord: 'Word en ligne',
  homeBtnExcel: 'Excel en ligne',
  homeCurrentLevel: 'Ton niveau',
  homePointsLabel: 'Points Informatique',
  homePointsToNext: (pts) => `Encore ${pts} pts pour le niveau suivant`,
  homeMaxLevel: 'Niveau maximum atteint ! 👑',
  homeMyBadges: 'Mes Badges',
  homeSeeCollection: 'Voir ma collection',
  homeStudentLessons: (classe, groupe) => `📚 Mes Leçons (${classe} · ${groupe})`,
  homeLatestLessons: '📚 Dernières Leçons',
  homeSeeAll: 'Tout voir →',
  homeNoLessons: 'Aucune leçon pour le moment',
  homeNoLessonsSub:
    'Les leçons ajoutées par Prof Mahfoud Mustapha apparaîtront ici automatiquement.',
  homeLessonMeta: 'Résumé · Exercice · Évaluation · Recherche',
  homeRecherchesTitle: '🔍 Recherches à consulter',
  homeRecherchesSub: 'Liens et ressources ajoutés par Prof Mahfoud Mustapha pour ta classe.',
  homeOfficeToolsTitle: 'Bureautique en ligne',
  homeOfficeToolsSub: 'Ouvre Microsoft Word ou Microsoft Excel directement dans le site.',

  wordPageTitle: 'Word en ligne',
  wordCardTitle: 'Microsoft Word en ligne',
  wordCardDesc:
    'Rédige tes textes, mets en forme tes documents et réalise tes travaux pratiques Microsoft Word directement dans INFORMATIQUE COLLÈGE.',
  wordOpenHereBtn: 'Ouvrir Word ici',
  excelPageTitle: 'Excel en ligne',
  excelCardTitle: 'Microsoft Excel en ligne',
  excelCardDesc:
    'Crée des tableaux, utilise des formules de calcul et réalise tes graphiques Microsoft Excel directement dans INFORMATIQUE COLLÈGE.',
  excelOpenHereBtn: 'Ouvrir Excel ici',
  officeFullscreenBtn: 'Plein écran',
  officeExitFullscreenBtn: 'Quitter plein écran',
  officeCloseBtn: 'Fermer',
  officeFallbackNotice:
    'Si Microsoft bloque l’affichage dans cette fenêtre, clique sur le bouton secours :',
  officeOpenNewTabBtn: 'Ouvrir en nouvel onglet',

  lessonsPageTitle: '📚 Mes Leçons',
  lessonsPageSubProf:
    'Crée et gère les leçons par Niveau (1APIC / 2APIC / 3APIC) et par Groupe.',
  lessonsPageSubStudent: (classe, groupe) =>
    `Tes leçons d’informatique pour ${classe} · ${groupe}.`,
  lessonsAddRecherche: '🔍 Ajouter une Recherche',
  lessonsCreateLesson: 'Ajouter une leçon',
  lessonsViewByClass: '🎒 Voir par Niveau :',
  lessonsFilterByMatiere: 'Matière :',
  lessonsAllMatieres: 'Toutes les matières',
  lessonsGroupFilter: 'Groupe :',
  lessonsAllGroups: 'Tous les groupes',
  lessonsAllClasses: 'Tous',
  lessonsSearchPlaceholderProf: 'Rechercher une leçon par titre ou niveau…',
  lessonsSearchPlaceholderStudent: (classe) => `Rechercher dans mes leçons ${classe}…`,
  lessonsRecherchesTitle: '🔍 Recherches publiées',
  lessonsViewBtn: 'Voir',
  lessonsEditBtn: '✏️ Modifier',
  lessonsDeleteBtn: '🗑️ Supprimer',
  lessonsShowBtn: '👁️ Afficher',
  lessonsHideBtn: '🙈 Masquer',
  lessonsHiddenBadge: 'Masquée',
  lessonsBackToLessons: 'Retour à Mes Leçons',
  lessonsDeleteThisLesson: 'Supprimer cette leçon',
  lessonsTabResume: 'Résumé',
  lessonsTabExercise: 'Exercice',
  lessonsTabEvaluation: 'Évaluation',
  lessonsTabRecherche: 'Recherche',
  lessonsEmptySearch: 'Aucune leçon trouvée pour cette recherche',
  lessonsEmptyTitle: 'Aucune leçon pour le moment',
  lessonsEmptySubProf:
    'Clique sur « Ajouter une leçon » pour créer une leçon en choisissant le Niveau (1APIC / 2APIC / 3APIC) et le Groupe.',
  lessonsEmptySubStudent:
    'Prof Mahfoud Mustapha publiera bientôt les leçons de ta classe ici.',
  lessonsNumberLabel: (n) => `Leçon ${n}`,
  lessonsPublished: 'Publiée ✅',
  lessonsDraft: 'Brouillon ✏️',
  lessonsReadyExercise: '🧩 Exercice prêt ✅',
  lessonsReadyEval: '🎯 Évaluation prête ✅',
  lessonsReadyRecherche: '🔍 Recherche prête ✅',
  lessonsSeeRecherche: '🔍 Ouvrir la Recherche',

  resumeTitle: '📖 Résumé de la leçon',
  resumeSubtitle: (niveau, isPublie) =>
    `Niveau ${niveau} · ${isPublie ? 'Publié ✅' : 'Brouillon ✏️'}`,
  resumeDownloadBtn: 'Télécharger PDF',
  resumeDownloadingBtn: 'Création PDF…',
  resumeEditBtn: 'Modifier le résumé',
  resumeWriteBtn: 'Écrire le résumé',
  resumeDeleteBtn: 'Supprimer le résumé',
  resumeEmptyTitle: 'Aucun résumé publié pour cette leçon',
  resumeEmptySubProf: 'Utilise les outils ci-dessous pour écrire, importer ou générer un résumé.',
  resumeEmptySubStudent: 'Prof Mahfoud Mustapha ajoutera bientôt le résumé ici.',
  resumeOpenFileBtn: 'Télécharger / Ouvrir',

  rechercheNoneTitle: 'Aucune recherche pour cette leçon',
  rechercheNoneProf: 'Ajoute un lien (YouTube, Google Drive, site éducatif…) pour tes élèves.',
  rechercheNoneStudent: 'Prof Mahfoud Mustapha n’a pas encore ajouté de recherche pour cette leçon.',
  rechercheLoadingVideo: (provider) => `Chargement du contenu ${provider}…`,
  rechercheBlockedMsg: 'Ce contenu ne peut pas s’afficher intégré. Ouvre-le dans un nouvel onglet :',
  rechercheOpenExternal: 'Ouvrir la recherche',

  quizNotReadyEval: 'Évaluation pas encore publiée',
  quizNotReadyEx: 'Exercice pas encore publié',
  quizNotReadySub: 'Prof Mahfoud Mustapha prépare les questions pour ta classe.',
  quizAlreadyDoneEval: 'Évaluation déjà effectuée ✅',
  quizAlreadyDoneEx: 'Exercice déjà effectué ✅',
  quizYourGrade: (score) => `Ta note : ${score} / 20`,
  quizDoneOn: (date) => `Effectué le ${date}`,
  quizDownloadEvalPdf: 'Télécharger mon relevé PDF',
  quizEvalHeader: '🎯 Évaluation notée',
  quizExHeader: '🧩 Exercice interactif',
  quizVerifiedCount: (done, total) => `${done}/${total} vérifiées`,
  quizDownloadPdf: 'Fiche PDF',
  quizLiveScore: 'Score en direct',
  quizPointsScale: (pts) => `${pts} pts`,
  quizAnswerPlaceholder: 'Écris ta réponse ici…',
  quizCheckAnswer: 'Vérifier ma réponse',
  quizCorrectMsg: (pts) => `Bravo ! Bonne réponse (+${pts} pts)`,
  quizWrongMsg: (answer) => `Pas tout à fait ! Bonne réponse : ${answer}`,
  quizFinishSeeResult: 'Terminer et voir ma note',
  quizFinishCalculate: 'Terminer et calculer ma note',
  quizSummaryLine: (correct, total, xp) =>
    `${correct}/${total} bonnes réponses · +${xp} points gagnés !`,
  quizAddedToProfile: 'Enregistré sur ton profil ✅',

  profileNotConnected: 'Aucun élève connecté',
  profileOpenIdentification: 'Aller à l’identification',

  parentNotFound: 'Élève lié introuvable',
  parentBackHome: 'Retour à l’accueil',
  parentSpaceBadge: '👨‍👩‍👧 Espace Parent',

  profValidatedStudentsTitle: '👥 Élèves validés',
  profFoundCount: (n) => `${n} affiché${n > 1 ? 's' : ''}`,
  profValidatedCount: (n) => `${n} élève${n > 1 ? 's' : ''} validé${n > 1 ? 's' : ''}`,
  profSearchStudentPlaceholder: 'Rechercher un élève par nom, prénom, niveau ou code…',
  profAllClasses: 'Tous les niveaux',
  profAllGroups: 'Tous les groupes',
  profClearFilterBtn: 'Effacer',
  profNoStudentFound: 'Aucun élève ne correspond aux filtres sélectionnés.',
  profFilterPhotoAll: 'Tous',
  profFilterPhotoWith: 'Avec photo',
  profFilterPhotoWithout: 'Sans photo',
  profRecherchesTab: 'Recherches',
  profRecherchesTitle: '🔍 Recherches publiées',
  profRecherchesSub:
    'Retrouve ici toutes les recherches sauvegardées. Elles s’affichent automatiquement dans l’espace des élèves du niveau et du groupe correspondants.',
  profRecherchesEmpty:
    'Aucune recherche enregistrée pour le moment. Clique sur « Ajouter une Recherche » pour en publier une.',
};

const AR: TranslationPack = {
  loadingSchool: 'جاري الاتصال بمنصة INFORMATIQUE COLLÈGE…',
  footerSchoolFallback: 'Prof Mahfoud Mustapha · 1APIC / 2APIC / 3APIC',
  footerCopyright: '© INFORMATIQUE COLLÈGE · Prof Mahfoud Mustapha',
  navAccueil: 'الرئيسية',
  navWord: 'Word أونلاين',
  navWordMobile: 'Word',
  navExcel: 'Excel أونلاين',
  navExcelMobile: 'Excel',
  navLecons: 'دروسي',
  navLeconsMobile: 'دروسي',
  navProfil: 'ملفي',
  navProfilMobile: 'ملفي',
  logout: 'خروج',
  modeProf: 'وضع الأستاذ',
  espaceProf: 'فضاء الأستاذ',
  espaceParent: 'فضاء الأولياء',

  idTopSubtitle: 'الإعدادي · 1APIC / 2APIC / 3APIC · Prof Mahfoud Mustapha',
  idWelcomeBadge: '💻 مرحباً بكم في INFORMATIQUE COLLÈGE',
  idHeroTitle: 'تعلّم Word و Excel والمعلوميات في الإعدادي!',
  idHeroBodyPrefix: 'اطلب ',
  idHeroBodyCode: 'رمز المؤسسة',
  idHeroBodySuffix:
    ' من الأستاذ Prof Mahfoud Mustapha، سجل في مستوى 1APIC أو 2APIC أو 3APIC وابدأ دروسك.',
  idFeatureLevels: '🎒 1APIC · 2APIC · 3APIC',
  idFeatureWordExcel: '📘 Word و 📊 Excel أونلاين',
  idFeaturePdf: '📄 ملخصات وتمارين PDF',
  idPendingSent: 'تم إرسال طلبك بنجاح!',
  idPendingTitle: 'في انتظار موافقة الأستاذ',
  idPendingWait: 'فور موافقة Prof Mahfoud Mustapha ستدخل تلقائياً إلى المنصة!',
  idPendingReset: 'تعديل الطلب / تغيير التلميذ',
  idFormTitle: 'تسجيل التلميذ',
  idFormSubtitle: 'أدخل معلوماتك للالتحاق بقسمك.',
  idChooseLangLabel: '🌐 اختر لغتك أولاً',
  idSchoolCodeLabel: '🔑 رمز المؤسسة (من Prof Mahfoud Mustapha)',
  idLastNameFrLabel: 'Nom en français (MAJUSCULES) *',
  idFirstNameFrLabel: 'Prénom en français (MAJUSCULES) *',
  idFrenchNameHint: 'إجباري بالحروف الفرنسية للائحة القسم الرسمية.',
  idFrenchNameRequiredError: 'يجب إدخال الاسم والنسب بالحروف الفرنسية.',
  idFirstNameArLabel: 'الاسم الشخصي بالعربية (اختياري)',
  idLastNameArLabel: 'الاسم العائلي بالعربية (اختياري)',
  idClassLabel: '🎒 المستوى (1APIC / 2APIC / 3APIC)',
  idGroupLabel: '👥 الفوج',
  idAvatarLabel: '🧑 الصورة الرمزية',
  idPhotoLabel: '📸 صورة التلميذ الدائرية (اختياري)',
  idPhotoAddBtn: 'إضافة صورتي',
  idPhotoChangeBtn: 'تغيير الصورة',
  idPhotoRemoveBtn: 'إزالة',
  idPhotoHint: 'تظهر بشكل دائري وتُضغط تلقائياً.',
  idGirl: 'تلميذة',
  idBoy: 'تلميذ',
  idSubmitBtn: 'إرسال طلبي إلى Prof Mahfoud Mustapha',
  idSubmittingBtn: 'جاري الإرسال…',
  idQuickLoginTitle: 'مسجل مسبقاً؟ دخول سريع',
  idQuickLoginSubtitle: 'إذا وافق Prof Mahfoud Mustapha على حسابك، ادخل من هنا:',
  idQuickLoginLastName: 'النسب (Nom)',
  idFirstNameLabel: 'الاسم (Prénom)',
  idQuickLoginBtn: 'الدخول الآن',
  idQuickLoginChecking: 'جاري التحقق…',
  idParentBoxTitle: '👨‍👩‍👧 هل أنتم أولياء أمور؟',
  idParentBoxSubtitle: 'تابعوا نقط وتقدم أبنائكم عبر رمز التلميذ.',
  idParentBoxBtn: 'فتح فضاء الأولياء',

  homeDefaultSchool: '🏫 INFORMATIQUE COLLÈGE · Prof Mahfoud Mustapha',
  homeWelcomeStudent: (prenom, emoji) => `مرحباً ${prenom}! ${emoji}`,
  homeWelcomeGuest: 'مرحباً بك في INFORMATIQUE COLLÈGE 💻',
  homeSubtitle:
    'تدرّب على Microsoft Word و Microsoft Excel مباشرة عبر الإنترنت، وراجع دروس Prof Mahfoud Mustapha وحمّل الملخصات بصيغة PDF.',
  homeBtnLessons: 'دروسي',
  homeBtnWord: 'Word أونلاين',
  homeBtnExcel: 'Excel أونلاين',
  homeCurrentLevel: 'مستواك الحالي',
  homePointsLabel: 'نقط المعلوميات',
  homePointsToNext: (pts) => `بقي ${pts} نقطة للمستوى التالي`,
  homeMaxLevel: 'وصلت إلى أعلى مستوى! 👑',
  homeMyBadges: 'أوسمتي',
  homeSeeCollection: 'عرض الأوسمة',
  homeStudentLessons: (classe, groupe) => `📚 دروسي (${classe} · ${groupe})`,
  homeLatestLessons: '📚 آخر الدروس',
  homeSeeAll: 'عرض الكل ←',
  homeNoLessons: 'لا توجد دروس حالياً',
  homeNoLessonsSub: 'ستظهر الدروس التي يضيفها Prof Mahfoud Mustapha هنا تلقائياً.',
  homeLessonMeta: 'ملخص · تمرين · تقييم · بحث',
  homeRecherchesTitle: '🔍 أبحاث وموارد للمراجعة',
  homeRecherchesSub: 'روابط وموارد أضافها Prof Mahfoud Mustapha لقسمك.',
  homeOfficeToolsTitle: 'المكتبيات عبر الإنترنت',
  homeOfficeToolsSub: 'افتح Microsoft Word أو Microsoft Excel مباشرة داخل الموقع.',

  wordPageTitle: 'Word أونلاين',
  wordCardTitle: 'Microsoft Word أونلاين',
  wordCardDesc:
    'اكتب نصوصك ونسّق مستنداتك وأنجز تطبيقات Microsoft Word مباشرة داخل منصة INFORMATIQUE COLLÈGE.',
  wordOpenHereBtn: 'Ouvrir Word ici',
  excelPageTitle: 'Excel أونلاين',
  excelCardTitle: 'Microsoft Excel أونلاين',
  excelCardDesc:
    'أنشئ الجداول واستعمل الصيغ الحسابية والمبيانات في Microsoft Excel مباشرة داخل منصة INFORMATIQUE COLLÈGE.',
  excelOpenHereBtn: 'Ouvrir Excel ici',
  officeFullscreenBtn: 'ملء الشاشة',
  officeExitFullscreenBtn: 'إنهاء ملء الشاشة',
  officeCloseBtn: 'إغلاق',
  officeFallbackNotice: 'إذا منعت Microsoft العرض داخل الإطار، اضغط على الزر الاحتياطي:',
  officeOpenNewTabBtn: 'Ouvrir en nouvel onglet',

  lessonsPageTitle: '📚 دروسي',
  lessonsPageSubProf:
    'أنشئ وأدر الدروس حسب المستوى (1APIC / 2APIC / 3APIC) والفوج.',
  lessonsPageSubStudent: (classe, groupe) =>
    `دروس المعلوميات لقسم ${classe} · ${groupe}.`,
  lessonsAddRecherche: '🔍 إضافة بحث',
  lessonsCreateLesson: 'إضافة درس',
  lessonsViewByClass: '🎒 تصفية حسب المستوى:',
  lessonsFilterByMatiere: 'المادة:',
  lessonsAllMatieres: 'كل المواد',
  lessonsGroupFilter: 'الفوج:',
  lessonsAllGroups: 'كل الأفواج',
  lessonsAllClasses: 'الكل',
  lessonsSearchPlaceholderProf: 'ابحث عن درس بالعنوان أو المستوى…',
  lessonsSearchPlaceholderStudent: (classe) => `ابحث في دروس ${classe}…`,
  lessonsRecherchesTitle: '🔍 الأبحاث المنشورة',
  lessonsViewBtn: 'عرض',
  lessonsEditBtn: '✏️ تعديل',
  lessonsDeleteBtn: '🗑️ حذف',
  lessonsShowBtn: '👁️ إظهار',
  lessonsHideBtn: '🙈 إخفاء',
  lessonsHiddenBadge: 'مخفي',
  lessonsBackToLessons: 'العودة إلى دروسي',
  lessonsDeleteThisLesson: 'حذف هذا الدرس',
  lessonsTabResume: 'الملخص',
  lessonsTabExercise: 'التمرين',
  lessonsTabEvaluation: 'التقييم',
  lessonsTabRecherche: 'البحث',
  lessonsEmptySearch: 'لم يتم العثور على أي درس بهذا البحث',
  lessonsEmptyTitle: 'لا توجد دروس حالياً',
  lessonsEmptySubProf:
    'اضغط على « إضافة درس » واختر المستوى (1APIC / 2APIC / 3APIC) والفوج.',
  lessonsEmptySubStudent: 'سينشر Prof Mahfoud Mustapha دروس قسمك قريباً هنا.',
  lessonsNumberLabel: (n) => `الدرس ${n}`,
  lessonsPublished: 'منشور ✅',
  lessonsDraft: 'مسودة ✏️',
  lessonsReadyExercise: '🧩 تمرين جاهز ✅',
  lessonsReadyEval: '🎯 تقييم جاهز ✅',
  lessonsReadyRecherche: '🔍 بحث جاهز ✅',
  lessonsSeeRecherche: '🔍 فتح البحث',

  resumeTitle: '📖 ملخص الدرس',
  resumeSubtitle: (niveau, isPublie) =>
    `المستوى ${niveau} · ${isPublie ? 'منشور ✅' : 'مسودة ✏️'}`,
  resumeDownloadBtn: 'تحميل PDF',
  resumeDownloadingBtn: 'جاري إنشاء PDF…',
  resumeEditBtn: 'تعديل الملخص',
  resumeWriteBtn: 'كتابة الملخص',
  resumeDeleteBtn: 'حذف الملخص',
  resumeEmptyTitle: 'لا يوجد ملخص منشور لهذا الدرس',
  resumeEmptySubProf: 'استعمل الأدوات أسفله لكتابة أو استيراد أو توليد ملخص.',
  resumeEmptySubStudent: 'سيضيف Prof Mahfoud Mustapha الملخص قريباً.',
  resumeOpenFileBtn: 'تحميل / فتح',

  rechercheNoneTitle: 'لا يوجد بحث لهذا الدرس',
  rechercheNoneProf: 'أضف رابطاً تعليمياً (YouTube أو Google Drive أو موقع…).',
  rechercheNoneStudent: 'لم يضف الأستاذ بحثاً لهذا الدرس بعد.',
  rechercheLoadingVideo: (provider) => `جاري تحميل محتوى ${provider}…`,
  rechercheBlockedMsg: 'لا يمكن عرض هذا الموقع هنا، افتحه في نافذة جديدة:',
  rechercheOpenExternal: 'فتح البحث',

  quizNotReadyEval: 'التقييم غير منشور بعد',
  quizNotReadyEx: 'التمرين غير منشور بعد',
  quizNotReadySub: 'يقوم Prof Mahfoud Mustapha بإعداد الأسئلة لقسمك.',
  quizAlreadyDoneEval: 'تم إنجاز التقييم سابقاً ✅',
  quizAlreadyDoneEx: 'تم إنجاز التمرين سابقاً ✅',
  quizYourGrade: (score) => `نقطتك: ${score} / 20`,
  quizDoneOn: (date) => `أُنجز بتاريخ ${date}`,
  quizDownloadEvalPdf: 'تحميل بيان النقط PDF',
  quizEvalHeader: '🎯 تقييم منقط',
  quizExHeader: '🧩 تمرين تفاعلي',
  quizVerifiedCount: (done, total) => `${done}/${total} تم التحقق منها`,
  quizDownloadPdf: 'ورقة PDF',
  quizLiveScore: 'النقطة المباشرة',
  quizPointsScale: (pts) => `${pts} ن`,
  quizAnswerPlaceholder: 'اكتب إجابتك هنا…',
  quizCheckAnswer: 'التحقق من إجابتي',
  quizCorrectMsg: (pts) => `أحسنت! إجابة صحيحة (+${pts} ن)`,
  quizWrongMsg: (answer) => `إجابة غير صحيحة. الجواب الصحيح: ${answer}`,
  quizFinishSeeResult: 'إنهاء وعرض النقطة',
  quizFinishCalculate: 'إنهاء وحساب النقطة',
  quizSummaryLine: (correct, total, xp) =>
    `${correct}/${total} إجابات صحيحة · +${xp} نقطة مكتسبة!`,
  quizAddedToProfile: 'تم الحفظ في ملفك ✅',

  profileNotConnected: 'لا يوجد تلميذ متصل',
  profileOpenIdentification: 'الذهاب إلى التسجيل',

  parentNotFound: 'تعذر العثور على التلميذ المرتبط',
  parentBackHome: 'العودة إلى الرئيسية',
  parentSpaceBadge: '👨‍👩‍👧 فضاء الأولياء',

  profValidatedStudentsTitle: '👥 التلاميذ المقبولون',
  profFoundCount: (n) => `${n} معروض`,
  profValidatedCount: (n) => `${n} تلميذ مقبول`,
  profSearchStudentPlaceholder: 'ابحث عن تلميذ بالاسم أو النسب أو المستوى أو الرمز…',
  profAllClasses: 'كل المستويات',
  profAllGroups: 'كل الأفواج',
  profClearFilterBtn: 'مسح',
  profNoStudentFound: 'لا يوجد تلميذ يطابق خيارات البحث.',
  profFilterPhotoAll: 'الكل (Tous)',
  profFilterPhotoWith: 'بصورة (Avec photo)',
  profFilterPhotoWithout: 'بدون صورة (Sans photo)',
  profRecherchesTab: 'الأبحاث',
  profRecherchesTitle: '🔍 الأبحاث المنشورة',
  profRecherchesSub:
    'تجد هنا جميع الأبحاث المحفوظة، وتظهر تلقائياً في فضاء التلاميذ حسب المستوى والفوج.',
  profRecherchesEmpty:
    'لا يوجد أي بحث محفوظ حالياً. اضغط على « إضافة بحث » لنشر أول بحث.',
};

const EN: TranslationPack = {
  loadingSchool: 'Connecting to INFORMATIQUE COLLÈGE…',
  footerSchoolFallback: 'Prof Mahfoud Mustapha · 1APIC / 2APIC / 3APIC',
  footerCopyright: '© INFORMATIQUE COLLÈGE · Prof Mahfoud Mustapha',
  navAccueil: 'Home',
  navWord: 'Word Online',
  navWordMobile: 'Word',
  navExcel: 'Excel Online',
  navExcelMobile: 'Excel',
  navLecons: 'My Lessons',
  navLeconsMobile: 'Lessons',
  navProfil: 'Profile',
  navProfilMobile: 'Profile',
  logout: 'Log out',
  modeProf: 'Teacher Mode',
  espaceProf: 'Teacher Desk',
  espaceParent: 'Parent Space',

  idTopSubtitle: 'Middle School · 1APIC / 2APIC / 3APIC · Prof Mahfoud Mustapha',
  idWelcomeBadge: '💻 Welcome to INFORMATIQUE COLLÈGE',
  idHeroTitle: 'Learn Word, Excel, and Computer Science in Middle School!',
  idHeroBodyPrefix: 'Ask Prof Mahfoud Mustapha for the ',
  idHeroBodyCode: 'School Code',
  idHeroBodySuffix:
    ', register in 1APIC, 2APIC, or 3APIC and access your lessons, Word Online, and Excel Online.',
  idFeatureLevels: '🎒 1APIC · 2APIC · 3APIC',
  idFeatureWordExcel: '📘 Word & 📊 Excel Online',
  idFeaturePdf: '📄 Summaries & PDF Quizzes',
  idPendingSent: 'Request sent!',
  idPendingTitle: 'Waiting for Teacher approval',
  idPendingWait:
    'As soon as Prof Mahfoud Mustapha clicks Accept, you will enter automatically!',
  idPendingReset: 'Edit my request / Switch student',
  idFormTitle: 'Student Sign-Up',
  idFormSubtitle: 'Fill in your details to join your class.',
  idChooseLangLabel: '🌐 Choose your language first',
  idSchoolCodeLabel: '🔑 School Code (provided by Prof Mahfoud Mustapha)',
  idLastNameFrLabel: 'Last Name in French (UPPERCASE) *',
  idFirstNameFrLabel: 'First Name in French (UPPERCASE) *',
  idFrenchNameHint: 'Required in Latin letters for the official class roster.',
  idFrenchNameRequiredError:
    'Please enter both your Last Name and First Name in Latin letters.',
  idFirstNameArLabel: 'First Name in Arabic (optional)',
  idLastNameArLabel: 'Last Name in Arabic (optional)',
  idClassLabel: '🎒 Level (1APIC / 2APIC / 3APIC)',
  idGroupLabel: '👥 Group',
  idAvatarLabel: '🧑 Avatar',
  idPhotoLabel: '📸 Round profile photo (optional)',
  idPhotoAddBtn: 'Add my photo',
  idPhotoChangeBtn: 'Change photo',
  idPhotoRemoveBtn: 'Remove',
  idPhotoHint: 'Circular avatar, compressed automatically.',
  idGirl: 'Girl',
  idBoy: 'Boy',
  idSubmitBtn: 'Send my request to Prof Mahfoud Mustapha',
  idSubmittingBtn: 'Sending…',
  idQuickLoginTitle: 'Already approved? Quick Login',
  idQuickLoginSubtitle: 'If Prof Mahfoud Mustapha already approved your account, sign in here:',
  idQuickLoginLastName: 'Last Name',
  idFirstNameLabel: 'First Name',
  idQuickLoginBtn: 'Sign in now',
  idQuickLoginChecking: 'Checking…',
  idParentBoxTitle: '👨‍👩‍👧 Are you a Parent?',
  idParentBoxSubtitle: 'Track your child’s grades and progress using their Student Code.',
  idParentBoxBtn: 'Open Parent Space',

  homeDefaultSchool: '🏫 INFORMATIQUE COLLÈGE · Prof Mahfoud Mustapha',
  homeWelcomeStudent: (prenom, emoji) => `Hello ${prenom}! ${emoji}`,
  homeWelcomeGuest: 'Welcome to INFORMATIQUE COLLÈGE 💻',
  homeSubtitle:
    'Practice Microsoft Word and Microsoft Excel online, study Prof Mahfoud Mustapha’s lessons, and download your summaries as PDF.',
  homeBtnLessons: 'My Lessons',
  homeBtnWord: 'Word Online',
  homeBtnExcel: 'Excel Online',
  homeCurrentLevel: 'Current Level',
  homePointsLabel: 'Computer Science Points',
  homePointsToNext: (pts) => `${pts} pts to next level`,
  homeMaxLevel: 'Max level reached! 👑',
  homeMyBadges: 'My Badges',
  homeSeeCollection: 'View collection',
  homeStudentLessons: (classe, groupe) => `📚 My Lessons (${classe} · ${groupe})`,
  homeLatestLessons: '📚 Latest Lessons',
  homeSeeAll: 'See all →',
  homeNoLessons: 'No lessons yet',
  homeNoLessonsSub:
    'Lessons added by Prof Mahfoud Mustapha will appear here automatically.',
  homeLessonMeta: 'Summary · Exercise · Evaluation · Research',
  homeRecherchesTitle: '🔍 Research Resources',
  homeRecherchesSub: 'Links and resources published by Prof Mahfoud Mustapha for your class.',
  homeOfficeToolsTitle: 'Online Office Tools',
  homeOfficeToolsSub: 'Launch Microsoft Word or Microsoft Excel right inside the website.',

  wordPageTitle: 'Word Online',
  wordCardTitle: 'Microsoft Word Online',
  wordCardDesc:
    'Write documents, format pages, and complete your Microsoft Word classwork directly inside INFORMATIQUE COLLÈGE.',
  wordOpenHereBtn: 'Ouvrir Word ici',
  excelPageTitle: 'Excel Online',
  excelCardTitle: 'Microsoft Excel Online',
  excelCardDesc:
    'Build spreadsheets, write formulas, and create charts in Microsoft Excel directly inside INFORMATIQUE COLLÈGE.',
  excelOpenHereBtn: 'Ouvrir Excel ici',
  officeFullscreenBtn: 'Fullscreen',
  officeExitFullscreenBtn: 'Exit fullscreen',
  officeCloseBtn: 'Close',
  officeFallbackNotice:
    'If Microsoft blocks embedded display in this frame, use the backup button:',
  officeOpenNewTabBtn: 'Ouvrir en nouvel onglet',

  lessonsPageTitle: '📚 My Lessons',
  lessonsPageSubProf:
    'Create and manage lessons by Level (1APIC / 2APIC / 3APIC) and Group.',
  lessonsPageSubStudent: (classe, groupe) =>
    `Your computer science lessons for ${classe} · ${groupe}.`,
  lessonsAddRecherche: '🔍 Add Research Link',
  lessonsCreateLesson: 'Add Lesson',
  lessonsViewByClass: '🎒 Filter by Level:',
  lessonsFilterByMatiere: 'Subject:',
  lessonsAllMatieres: 'All subjects',
  lessonsGroupFilter: 'Group:',
  lessonsAllGroups: 'All groups',
  lessonsAllClasses: 'All',
  lessonsSearchPlaceholderProf: 'Search lessons by title or level…',
  lessonsSearchPlaceholderStudent: (classe) => `Search my ${classe} lessons…`,
  lessonsRecherchesTitle: '🔍 Published Research Links',
  lessonsViewBtn: 'Open',
  lessonsEditBtn: '✏️ Edit',
  lessonsDeleteBtn: '🗑️ Delete',
  lessonsShowBtn: '👁️ Show',
  lessonsHideBtn: '🙈 Hide',
  lessonsHiddenBadge: 'Hidden',
  lessonsBackToLessons: 'Back to My Lessons',
  lessonsDeleteThisLesson: 'Delete this lesson',
  lessonsTabResume: 'Summary',
  lessonsTabExercise: 'Exercise',
  lessonsTabEvaluation: 'Evaluation',
  lessonsTabRecherche: 'Research',
  lessonsEmptySearch: 'No lessons match this search',
  lessonsEmptyTitle: 'No lessons yet',
  lessonsEmptySubProf:
    'Click "Add Lesson" to create one by choosing Level (1APIC / 2APIC / 3APIC) and Group.',
  lessonsEmptySubStudent: 'Prof Mahfoud Mustapha will publish your class lessons here soon.',
  lessonsNumberLabel: (n) => `Lesson ${n}`,
  lessonsPublished: 'Published ✅',
  lessonsDraft: 'Draft ✏️',
  lessonsReadyExercise: '🧩 Exercise ready ✅',
  lessonsReadyEval: '🎯 Evaluation ready ✅',
  lessonsReadyRecherche: '🔍 Research ready ✅',
  lessonsSeeRecherche: '🔍 Open Research',

  resumeTitle: '📖 Lesson Summary',
  resumeSubtitle: (niveau, isPublie) =>
    `Level ${niveau} · ${isPublie ? 'Published ✅' : 'Draft ✏️'}`,
  resumeDownloadBtn: 'Download PDF',
  resumeDownloadingBtn: 'Building PDF…',
  resumeEditBtn: 'Edit summary',
  resumeWriteBtn: 'Write summary',
  resumeDeleteBtn: 'Delete summary',
  resumeEmptyTitle: 'No published summary yet',
  resumeEmptySubProf: 'Use the tools below to write, upload, or generate a summary.',
  resumeEmptySubStudent: 'Prof Mahfoud Mustapha will add the summary soon.',
  resumeOpenFileBtn: 'Download / Open',

  rechercheNoneTitle: 'No research link for this lesson',
  rechercheNoneProf: 'Add a link (YouTube, Google Drive, educational website…) for students.',
  rechercheNoneStudent: 'Prof Mahfoud Mustapha has not added a research link yet.',
  rechercheLoadingVideo: (provider) => `Loading ${provider} content…`,
  rechercheBlockedMsg: 'This website cannot be embedded. Open it in a new tab:',
  rechercheOpenExternal: 'Open research',

  quizNotReadyEval: 'Evaluation not published yet',
  quizNotReadyEx: 'Exercise not published yet',
  quizNotReadySub: 'Prof Mahfoud Mustapha is preparing questions for your class.',
  quizAlreadyDoneEval: 'Evaluation already completed ✅',
  quizAlreadyDoneEx: 'Exercise already completed ✅',
  quizYourGrade: (score) => `Your grade: ${score} / 20`,
  quizDoneOn: (date) => `Completed on ${date}`,
  quizDownloadEvalPdf: 'Download PDF report',
  quizEvalHeader: '🎯 Graded Evaluation',
  quizExHeader: '🧩 Interactive Exercise',
  quizVerifiedCount: (done, total) => `${done}/${total} checked`,
  quizDownloadPdf: 'PDF Sheet',
  quizLiveScore: 'Live Score',
  quizPointsScale: (pts) => `${pts} pts`,
  quizAnswerPlaceholder: 'Type your answer here…',
  quizCheckAnswer: 'Check my answer',
  quizCorrectMsg: (pts) => `Great job! Correct answer (+${pts} pts)`,
  quizWrongMsg: (answer) => `Not quite! Correct answer: ${answer}`,
  quizFinishSeeResult: 'Finish and view grade',
  quizFinishCalculate: 'Finish and calculate grade',
  quizSummaryLine: (correct, total, xp) =>
    `${correct}/${total} correct answers · +${xp} points earned!`,
  quizAddedToProfile: 'Saved to your profile ✅',

  profileNotConnected: 'No student signed in',
  profileOpenIdentification: 'Go to sign-in',

  parentNotFound: 'Linked student not found',
  parentBackHome: 'Back to Home',
  parentSpaceBadge: '👨‍👩‍👧 Parent Space',

  profValidatedStudentsTitle: '👥 Approved Students',
  profFoundCount: (n) => `${n} shown`,
  profValidatedCount: (n) => `${n} approved student${n > 1 ? 's' : ''}`,
  profSearchStudentPlaceholder: 'Search student by name, level, or code…',
  profAllClasses: 'All levels',
  profAllGroups: 'All groups',
  profClearFilterBtn: 'Clear',
  profNoStudentFound: 'No student matches the selected filters.',
  profFilterPhotoAll: 'All (Tous)',
  profFilterPhotoWith: 'With photo',
  profFilterPhotoWithout: 'Without photo',
  profRecherchesTab: 'Research',
  profRecherchesTitle: '🔍 Published Research Links',
  profRecherchesSub:
    'Manage all saved research links here. They automatically appear for students in the matching level and group.',
  profRecherchesEmpty:
    'No research links saved yet. Click "Add Research Link" to publish one.',
};

export const TRANSLATIONS: Record<AppLanguage, TranslationPack> = {
  fr: FR,
  ar: AR,
  en: EN,
};

export function hasArabicChars(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || '');
}

export function formatLevelForLang(classe: NiveauClasse, lang: AppLanguage): string {
  if (lang === 'ar') {
    if (classe === '1APIC') return '1APIC · الأولى إعدادي';
    if (classe === '2APIC') return '2APIC · الثانية إعدادي';
    return '3APIC · الثالثة إعدادي';
  }
  if (lang === 'en') {
    if (classe === '1APIC') return '1APIC · 1st Year Middle School';
    if (classe === '2APIC') return '2APIC · 2nd Year Middle School';
    return '3APIC · 3rd Year Middle School';
  }
  if (classe === '1APIC') return '1APIC · 1ère Année Collège';
  if (classe === '2APIC') return '2APIC · 2ème Année Collège';
  return '3APIC · 3ème Année Collège';
}

export function formatMatiereForLang(matiere: MatiereType, lang: AppLanguage): string {
  if (lang === 'ar') {
    return matiere === 'Microsoft Excel' ? 'Microsoft Excel (إكسل)' : 'Microsoft Word (وورد)';
  }
  return matiere;
}

export function formatTargetGroupForLang(groupe: TargetGroupe | string, lang: AppLanguage): string {
  const g = (groupe || 'Tous').trim();
  if (lang === 'ar') {
    if (g === 'A' || g === 'Groupe A') return 'الفوج A';
    if (g === 'B' || g === 'Groupe B') return 'الفوج B';
    return 'كل الأفواج';
  }
  if (lang === 'en') {
    if (g === 'A' || g === 'Groupe A') return 'Group A';
    if (g === 'B' || g === 'Groupe B') return 'Group B';
    return 'All groups';
  }
  if (g === 'A' || g === 'Groupe A') return 'Groupe A';
  if (g === 'B' || g === 'Groupe B') return 'Groupe B';
  return 'Tous les groupes';
}

export function translateCollegeLevelName(nom: string, lang: AppLanguage): string {
  if (lang === 'ar') {
    if (nom === 'Apprenti') return 'مبتدئ';
    if (nom === 'Informaticien') return 'معلوماتي';
    if (nom === 'Super Informaticien') return 'معلوماتي متميز';
    return 'خبير المعلوميات';
  }
  if (lang === 'en') {
    if (nom === 'Apprenti') return 'Apprentice';
    if (nom === 'Informaticien') return 'IT Explorer';
    if (nom === 'Super Informaticien') return 'Super IT Pro';
    return 'IT Master';
  }
  return nom;
}

export function getTranslatedLessonTitle(lesson: Lesson, _lang: AppLanguage): string {
  return lesson.titre;
}

export function getTranslatedLessonResume(lesson: Lesson, _lang: AppLanguage): string {
  return lesson.resume || lesson.contenu || '';
}

export function getTranslatedQuestion(
  q: ExerciseQuestion,
  lang: AppLanguage
): {
  question: string;
  choix: { raw: string; label: string }[];
  bonneReponseLabel: string;
  explication: string;
} {
  const translateVF = (val: string) => {
    if (q.type !== 'Vrai/Faux') return val;
    if (lang === 'ar') return val === 'Vrai' ? 'صحيح' : val === 'Faux' ? 'خطأ' : val;
    if (lang === 'en') return val === 'Vrai' ? 'True' : val === 'Faux' ? 'False' : val;
    return val;
  };
  return {
    question: q.question,
    choix: q.choix.map((raw) => ({ raw, label: translateVF(raw) })),
    bonneReponseLabel: translateVF(q.bonneReponse),
    explication: q.explication,
  };
}
