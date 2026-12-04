export type NiveauClasse = '1APIC' | '2APIC' | '3APIC';

export type MatiereType = 'Microsoft Word' | 'Microsoft Excel';

export type GroupeClasse = 'Groupe A' | 'Groupe B';

export type TargetGroupe = 'Tous' | 'A' | 'B';

export type AvatarKey = 'fille' | 'garcon';

export type ActiveTab = 'accueil' | 'word' | 'excel' | 'lecons' | 'profil' | 'prof';

export type QuestionType = 'QCM' | 'Vrai/Faux' | 'Compléter';

export type PhotoFilter = 'tous' | 'avec_photo' | 'sans_photo';

export interface School {
  id: string;
  nomEcole: string;
  codeEcole: string;
  codeProf?: string;
  updatedAt?: string;
}

export interface StudentRequest {
  id: string;
  codeEcole: string;
  nom: string;
  prenom: string;
  nomArabe?: string;
  prenomArabe?: string;
  classe: NiveauClasse;
  groupe: GroupeClasse;
  avatar: AvatarKey;
  photo_URL?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  nom: string;
  prenom: string;
  nomArabe?: string;
  prenomArabe?: string;
  classe: NiveauClasse;
  groupe: GroupeClasse;
  codeEcole?: string;
  codeEleve?: string;
  parentId?: string;
  parentNom?: string;
  avatar: AvatarKey;
  photo_URL?: string;
  points: number;
  badges: string[];
  derniereActivite: string;
}

export interface ParentAccount {
  id: string;
  nom: string;
  codeEcole: string;
  eleveId: string;
  codeEleve: string;
  createdAt: string;
}

export interface Lesson {
  id: string;
  titre: string;
  classe: NiveauClasse;
  niveau: NiveauClasse;
  matiere?: string;
  groupe: TargetGroupe;
  codeEcole: string;
  resume: string;
  contenu: string;
  resumeBrouillon?: string;
  resumePDF_URL?: string;
  resumeFileName?: string;
  resumeFileType?: 'pdf' | 'image' | 'url' | '';
  recherche_URL?: string;
  masquee?: boolean;
  statut: 'brouillon' | 'publie';
  createdAt: string;
  updatedAt?: string;
}

export interface ExerciseQuestion {
  id: string;
  question: string;
  type: QuestionType;
  choix: string[];
  bonneReponse: string;
  explication: string;
  points: number;
}

export interface Exercise {
  id: string;
  lessonId: string;
  type: 'exercice' | 'evaluation';
  questions: ExerciseQuestion[];
  statut: 'brouillon' | 'publie';
  codeEcole: string;
  classe: NiveauClasse;
  groupe: TargetGroupe;
  titre: string;
  contenu?: string;
  fichier_URL?: string;
  fichier_nom?: string;
  fichier_type?: 'pdf' | 'image' | 'url' | '';
  updatedAt: string;
}

export interface Result {
  id: string;
  studentId: string;
  lessonId: string;
  type: 'exercice' | 'evaluation';
  score: number;
  date: string;
  classe?: NiveauClasse;
  groupe?: GroupeClasse;
  badgeGagne?: string;
  answers?: Record<string, string>;
}
