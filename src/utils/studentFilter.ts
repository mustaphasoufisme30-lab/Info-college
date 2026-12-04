import type { NiveauClasse, Student, TargetGroupe } from '../types';
import { normalizeClassValue, normalizeSchoolCode } from './collegeLogic';

export interface ScopedContentItem {
  codeEcole?: string;
  classe?: NiveauClasse;
  niveau?: NiveauClasse;
  groupe?: TargetGroupe;
}

/**
 * Filtre strictement le contenu visible par un élève selon son école, son niveau (1APIC/2APIC/3APIC) et son groupe (A/B/Tous).
 */
export function getContenuPourEleve<T extends ScopedContentItem>(
  student: Student,
  items: T[],
  fallbackSchoolCode?: string
): T[] {
  const studentSchool = normalizeSchoolCode(student.codeEcole || fallbackSchoolCode);
  const studentClasse = normalizeClassValue(student.classe);
  const studentGroupLetter = student.groupe === 'Groupe B' ? 'B' : 'A';

  return items.filter((item) => {
    const itemClasse = normalizeClassValue(item.classe || item.niveau);
    if (itemClasse !== studentClasse) return false;

    const itemGroup = item.groupe || 'Tous';
    if (itemGroup !== 'Tous' && itemGroup !== studentGroupLetter) return false;

    const itemSchool = normalizeSchoolCode(item.codeEcole);
    if (studentSchool && itemSchool && itemSchool !== studentSchool) return false;

    return true;
  });
}
