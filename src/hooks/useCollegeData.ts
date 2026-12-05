import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import type {
  AvatarKey,
  Exercise,
  ExerciseQuestion,
  GroupeClasse,
  Lesson,
  NiveauClasse,
  ParentAccount,
  Result,
  School,
  Student,
  StudentRequest,
  TargetGroupe,
} from '../types';
import {
  generateStudentCode,
  normalizeClassValue,
} from '../utils/collegeLogic';

export function useCollegeData() {
  const [schools, setSchools] = useState<School[]>([]);
  const [requests, setRequests] = useState<StudentRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [parents, setParents] = useState<ParentAccount[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [firestoreWarning, setFirestoreWarning] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const settled = new Set<string>();
    const markReady = (name: string) => {
      settled.add(name);
      if (active && settled.size >= 4) {
        setLoading(false);
      }
    };

    // Safety fallback so UI never stays stuck on a loading screen if network is slow
    const loadingTimer = window.setTimeout(() => {
      if (active) setLoading(false);
    }, 2500);

    const handleSnapError = (colName: string, err: Error) => {
      if (!active) return;
      markReady(colName);
      setFirestoreWarning(
        `Synchronisation Firestore (${colName}) : ${err.message}. Vérifiez les règles Firestore de votre projet informatique-college.`
      );
    };

    const unsubSchools = onSnapshot(
      collection(db, 'schools'),
      (snap) => {
        if (!active) return;
        const list: School[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nomEcole: String(data.nomEcole ?? ''),
            codeEcole: String(data.codeEcole ?? '').trim().toUpperCase(),
            codeProf: typeof data.codeProf === 'string' ? data.codeProf : undefined,
            updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
          };
        });
        setSchools(list);
        markReady('schools');
      },
      (err) => handleSnapError('schools', err)
    );

    const unsubRequests = onSnapshot(
      collection(db, 'requests'),
      (snap) => {
        if (!active) return;
        const list: StudentRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            codeEcole: String(data.codeEcole ?? ''),
            nom: String(data.nom ?? ''),
            prenom: String(data.prenom ?? ''),
            nomArabe: typeof data.nomArabe === 'string' ? data.nomArabe : '',
            prenomArabe: typeof data.prenomArabe === 'string' ? data.prenomArabe : '',
            classe: normalizeClassValue(String(data.classe ?? '1APIC')),
            groupe: (data.groupe === 'Groupe B' ? 'Groupe B' : 'Groupe A') as GroupeClasse,
            avatar: (data.avatar === 'fille' ? 'fille' : 'garcon') as AvatarKey,
            photo_URL: typeof data.photo_URL === 'string' ? data.photo_URL : '',
            createdAt: String(data.createdAt ?? ''),
          };
        });
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setRequests(list);
        markReady('requests');
      },
      (err) => handleSnapError('requests', err)
    );

    const unsubStudents = onSnapshot(
      collection(db, 'students'),
      (snap) => {
        if (!active) return;
        const list: Student[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nom: String(data.nom ?? ''),
            prenom: String(data.prenom ?? ''),
            nomArabe: typeof data.nomArabe === 'string' ? data.nomArabe : '',
            prenomArabe: typeof data.prenomArabe === 'string' ? data.prenomArabe : '',
            classe: normalizeClassValue(String(data.classe ?? '1APIC')),
            groupe: (data.groupe === 'Groupe B' ? 'Groupe B' : 'Groupe A') as GroupeClasse,
            codeEcole: typeof data.codeEcole === 'string' ? data.codeEcole : '',
            codeEleve:
              typeof data.codeEleve === 'string' && data.codeEleve.trim()
                ? data.codeEleve.trim().toUpperCase()
                : undefined,
            parentId: typeof data.parentId === 'string' ? data.parentId : undefined,
            parentNom: typeof data.parentNom === 'string' ? data.parentNom : undefined,
            avatar: (data.avatar === 'fille' ? 'fille' : 'garcon') as AvatarKey,
            photo_URL: typeof data.photo_URL === 'string' ? data.photo_URL : '',
            points: Number(data.points ?? 0),
            badges: Array.isArray(data.badges) ? data.badges.map(String) : [],
            derniereActivite: String(data.derniereActivite ?? ''),
          };
        });
        list.sort((a, b) => a.nom.localeCompare(b.nom));
        setStudents(list);
        markReady('students');
      },
      (err) => handleSnapError('students', err)
    );

    const unsubParents = onSnapshot(
      collection(db, 'parents'),
      (snap) => {
        if (!active) return;
        const list: ParentAccount[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nom: String(data.nom ?? ''),
            codeEcole: String(data.codeEcole ?? ''),
            eleveId: String(data.eleveId ?? ''),
            codeEleve: String(data.codeEleve ?? ''),
            createdAt: String(data.createdAt ?? ''),
          };
        });
        setParents(list);
        markReady('parents');
      },
      (err) => handleSnapError('parents', err)
    );

    const unsubLessons = onSnapshot(
      collection(db, 'lessons'),
      (snap) => {
        if (!active) return;
        const list: Lesson[] = snap.docs.map((d) => {
          const data = d.data();
          const classe = normalizeClassValue(String(data.classe ?? data.niveau ?? '1APIC'));
          return {
            id: d.id,
            titre: String(data.titre ?? ''),
            classe,
            niveau: classe,
            matiere: typeof data.matiere === 'string' ? data.matiere.trim() : '',
            groupe: (data.groupe === 'A' || data.groupe === 'B' ? data.groupe : 'Tous') as TargetGroupe,
            codeEcole: String(data.codeEcole ?? ''),
            resume: String(data.resume ?? ''),
            contenu: String(data.contenu ?? data.resume ?? ''),
            resumeBrouillon:
              typeof data.resumeBrouillon === 'string' ? data.resumeBrouillon : '',
            resumePDF_URL: typeof data.resumePDF_URL === 'string' ? data.resumePDF_URL : '',
            resumeFileName: typeof data.resumeFileName === 'string' ? data.resumeFileName : '',
            resumeFileType: (data.resumeFileType ?? '') as Lesson['resumeFileType'],
            recherche_URL:
              typeof data.recherche_URL === 'string'
                ? data.recherche_URL.trim()
                : typeof data.rechercheUrl === 'string'
                  ? data.rechercheUrl.trim()
                  : '',
            masquee: Boolean(data.masquee),
            statut: data.statut === 'publie' ? 'publie' : 'brouillon',
            createdAt: String(data.createdAt ?? ''),
            updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
          };
        });
        list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        setLessons(list);
        markReady('lessons');
      },
      (err) => handleSnapError('lessons', err)
    );

    const unsubExercises = onSnapshot(
      collection(db, 'exercises'),
      (snap) => {
        if (!active) return;
        const list: Exercise[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            lessonId: String(data.lessonId ?? ''),
            type: data.type === 'evaluation' ? 'evaluation' : 'exercice',
            questions: Array.isArray(data.questions)
              ? (data.questions as ExerciseQuestion[])
              : [],
            statut: data.statut === 'publie' ? 'publie' : 'brouillon',
            codeEcole: String(data.codeEcole ?? ''),
            classe: normalizeClassValue(String(data.classe ?? '1APIC')),
            groupe: (data.groupe === 'A' || data.groupe === 'B' ? data.groupe : 'Tous') as TargetGroupe,
            titre: String(data.titre ?? ''),
            contenu: typeof data.contenu === 'string' ? data.contenu : '',
            fichier_URL: typeof data.fichier_URL === 'string' ? data.fichier_URL : '',
            fichier_nom: typeof data.fichier_nom === 'string' ? data.fichier_nom : '',
            fichier_type: (data.fichier_type ?? '') as Exercise['fichier_type'],
            updatedAt: String(data.updatedAt ?? ''),
          };
        });
        setExercises(list);
        markReady('exercises');
      },
      (err) => handleSnapError('exercises', err)
    );

    const unsubResults = onSnapshot(
      collection(db, 'results'),
      (snap) => {
        if (!active) return;
        const list: Result[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            studentId: String(data.studentId ?? ''),
            lessonId: String(data.lessonId ?? ''),
            type: data.type === 'evaluation' ? 'evaluation' : 'exercice',
            score: Number(data.score ?? 0),
            date: String(data.date ?? ''),
            classe: data.classe ? normalizeClassValue(String(data.classe)) : undefined,
            groupe: (data.groupe === 'Groupe B'
              ? 'Groupe B'
              : data.groupe === 'Groupe A'
                ? 'Groupe A'
                : undefined) as GroupeClasse | undefined,
            badgeGagne: typeof data.badgeGagne === 'string' ? data.badgeGagne : undefined,
            answers:
              data.answers && typeof data.answers === 'object'
                ? (data.answers as Record<string, string>)
                : undefined,
          };
        });
        list.sort((a, b) => b.date.localeCompare(a.date));
        setResults(list);
        markReady('results');
      },
      (err) => handleSnapError('results', err)
    );

    return () => {
      active = false;
      window.clearTimeout(loadingTimer);
      unsubSchools();
      unsubRequests();
      unsubStudents();
      unsubParents();
      unsubLessons();
      unsubExercises();
      unsubResults();
    };
  }, []);

  const saveSchool = useCallback(
    async (nomEcole: string, codeEcole: string, existingId?: string) => {
      const cleanCode = codeEcole.trim().toUpperCase();
      const now = new Date().toISOString();
      if (existingId) {
        await updateDoc(doc(db, 'schools', existingId), {
          nomEcole: nomEcole.trim(),
          codeEcole: cleanCode,
          updatedAt: now,
        });
      } else {
        await addDoc(collection(db, 'schools'), {
          nomEcole: nomEcole.trim(),
          codeEcole: cleanCode,
          codeProf: '1234',
          updatedAt: now,
        });
      }
    },
    []
  );

  const saveProfCode = useCallback(async (newCode: string, existingSchool: School | null) => {
    const now = new Date().toISOString();
    if (existingSchool) {
      await updateDoc(doc(db, 'schools', existingSchool.id), {
        codeProf: newCode.trim(),
        updatedAt: now,
      });
    } else {
      await addDoc(collection(db, 'schools'), {
        nomEcole: 'Collège INFORMATIQUE COLLÈGE',
        codeEcole: 'INFOCOLLEGE-2026',
        codeProf: newCode.trim(),
        updatedAt: now,
      });
    }
  }, []);

  const createStudentRequest = useCallback(
    async (payload: {
      codeEcole: string;
      nom: string;
      prenom: string;
      nomArabe?: string;
      prenomArabe?: string;
      classe: NiveauClasse;
      groupe: GroupeClasse;
      avatar: AvatarKey;
      photo_URL?: string;
    }): Promise<string> => {
      const ref = await addDoc(collection(db, 'requests'), {
        codeEcole: payload.codeEcole.trim().toUpperCase(),
        nom: payload.nom.trim(),
        prenom: payload.prenom.trim(),
        nomArabe: (payload.nomArabe ?? '').trim(),
        prenomArabe: (payload.prenomArabe ?? '').trim(),
        classe: payload.classe,
        groupe: payload.groupe,
        avatar: payload.avatar,
        photo_URL: payload.photo_URL ?? '',
        createdAt: new Date().toISOString(),
      });
      return ref.id;
    },
    []
  );

  const acceptStudentRequest = useCallback(
    async (req: StudentRequest, existingCodes: string[]) => {
      const codeEleve = generateStudentCode(req.prenom, req.classe, existingCodes);
      await setDoc(doc(db, 'students', req.id), {
        nom: req.nom,
        prenom: req.prenom,
        nomArabe: req.nomArabe ?? '',
        prenomArabe: req.prenomArabe ?? '',
        classe: req.classe,
        groupe: req.groupe,
        codeEcole: req.codeEcole,
        codeEleve,
        avatar: req.avatar,
        photo_URL: req.photo_URL ?? '',
        points: 0,
        badges: [],
        derniereActivite: new Date().toISOString(),
      });
      await deleteDoc(doc(db, 'requests', req.id));
    },
    []
  );

  const refuseStudentRequest = useCallback(async (reqId: string) => {
    await deleteDoc(doc(db, 'requests', reqId));
  }, []);

  const deleteStudent = useCallback(async (studentId: string) => {
    await deleteDoc(doc(db, 'students', studentId));
  }, []);

  const updateStudentPhoto = useCallback(async (studentId: string, photoUrl: string) => {
    await updateDoc(doc(db, 'students', studentId), {
      photo_URL: photoUrl,
      derniereActivite: new Date().toISOString(),
    });
  }, []);

  const ensureStudentCode = useCallback(
    async (student: Student, existingCodes: string[]): Promise<string> => {
      if (student.codeEleve) return student.codeEleve;
      const code = generateStudentCode(student.prenom, student.classe, existingCodes);
      await updateDoc(doc(db, 'students', student.id), { codeEleve: code });
      return code;
    },
    []
  );

  const regenerateStudentCode = useCallback(
    async (student: Student, existingCodes: string[]): Promise<string> => {
      const code = generateStudentCode(student.prenom, student.classe, existingCodes);
      await updateDoc(doc(db, 'students', student.id), { codeEleve: code });
      return code;
    },
    []
  );

  const linkParentToStudent = useCallback(
    async (params: {
      parentNom: string;
      codeEcole: string;
      student: Student;
    }): Promise<string> => {
      const ref = await addDoc(collection(db, 'parents'), {
        nom: params.parentNom.trim(),
        codeEcole: params.codeEcole.trim().toUpperCase(),
        eleveId: params.student.id,
        codeEleve: params.student.codeEleve ?? '',
        createdAt: new Date().toISOString(),
      });
      await updateDoc(doc(db, 'students', params.student.id), {
        parentId: ref.id,
        parentNom: params.parentNom.trim(),
      });
      return ref.id;
    },
    []
  );

  const createLesson = useCallback(
    async (
      titre: string,
      classe: NiveauClasse,
      groupe: TargetGroupe,
      codeEcole: string
    ): Promise<string> => {
      const now = new Date().toISOString();
      const ref = await addDoc(collection(db, 'lessons'), {
        titre: titre.trim(),
        classe,
        niveau: classe,
        matiere: '',
        groupe,
        codeEcole: codeEcole.trim().toUpperCase(),
        resume: '',
        contenu: '',
        resumeBrouillon: '',
        resumePDF_URL: '',
        resumeFileName: '',
        resumeFileType: '',
        recherche_URL: '',
        masquee: false,
        statut: 'publie',
        createdAt: now,
        updatedAt: now,
      });
      return ref.id;
    },
    []
  );

  const updateLesson = useCallback(async (lessonId: string, patch: Partial<Lesson>) => {
    const now = new Date().toISOString();
    await updateDoc(doc(db, 'lessons', lessonId), {
      ...patch,
      updatedAt: now,
    });
    setLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, ...patch, updatedAt: now } : l))
    );
  }, []);

  const saveLessonRecherche = useCallback(
    async (lessonId: string, rechercheUrl: string, fallbackSchoolCode?: string) => {
      const cleanUrl = rechercheUrl.trim();
      const now = new Date().toISOString();
      const patch: Partial<Lesson> = cleanUrl
        ? {
            recherche_URL: cleanUrl,
            statut: 'publie',
            masquee: false,
            ...(fallbackSchoolCode?.trim()
              ? { codeEcole: fallbackSchoolCode.trim().toUpperCase() }
              : {}),
          }
        : {
            recherche_URL: '',
          };
      await updateDoc(doc(db, 'lessons', lessonId), {
        ...patch,
        updatedAt: now,
      });
      setLessons((prev) =>
        prev.map((l) => (l.id === lessonId ? { ...l, ...patch, updatedAt: now } : l))
      );
    },
    []
  );

  const deleteLesson = useCallback(async (lessonId: string) => {
    await deleteDoc(doc(db, 'lessons', lessonId));
  }, []);

  const saveExerciseDoc = useCallback(
    async (
      lessonId: string,
      type: 'exercice' | 'evaluation',
      questions: ExerciseQuestion[],
      statut: 'brouillon' | 'publie',
      meta: {
        codeEcole: string;
        classe: NiveauClasse;
        groupe: TargetGroupe;
        titre: string;
        contenu?: string;
        fichier_URL?: string;
        fichier_nom?: string;
        fichier_type?: 'pdf' | 'image' | 'url' | '';
      }
    ) => {
      const docId = `${lessonId}_${type}`;
      await setDoc(doc(db, 'exercises', docId), {
        lessonId,
        type,
        questions,
        statut,
        codeEcole: meta.codeEcole.trim().toUpperCase(),
        classe: meta.classe,
        groupe: meta.groupe,
        titre: meta.titre,
        contenu: meta.contenu ?? '',
        fichier_URL: meta.fichier_URL ?? '',
        fichier_nom: meta.fichier_nom ?? '',
        fichier_type: meta.fichier_type ?? '',
        updatedAt: new Date().toISOString(),
      });
    },
    []
  );

  const recordQuizResult = useCallback(
    async (params: {
      student: Student;
      lessonId: string;
      type: 'exercice' | 'evaluation';
      scoreSur20: number;
      earnedXp: number;
      unlockedBadgeIds: string[];
      medalLabel?: string;
      answers?: Record<string, string>;
    }) => {
      const now = new Date().toISOString();
      await addDoc(collection(db, 'results'), {
        studentId: params.student.id,
        lessonId: params.lessonId,
        type: params.type,
        score: params.scoreSur20,
        date: now,
        classe: params.student.classe,
        groupe: params.student.groupe,
        badgeGagne: params.medalLabel ?? '',
        answers: params.answers ?? {},
      });

      const mergedBadges = Array.from(
        new Set([...(params.student.badges ?? []), ...params.unlockedBadgeIds])
      );
      await updateDoc(doc(db, 'students', params.student.id), {
        points: (params.student.points || 0) + params.earnedXp,
        badges: mergedBadges,
        derniereActivite: now,
      });
    },
    []
  );

  return {
    schools,
    requests,
    students,
    parents,
    lessons,
    exercises,
    results,
    loading,
    firestoreWarning,
    saveSchool,
    saveProfCode,
    createStudentRequest,
    acceptStudentRequest,
    refuseStudentRequest,
    deleteStudent,
    updateStudentPhoto,
    ensureStudentCode,
    regenerateStudentCode,
    linkParentToStudent,
    createLesson,
    updateLesson,
    saveLessonRecherche,
    deleteLesson,
    saveExerciseDoc,
    recordQuizResult,
  };
}
