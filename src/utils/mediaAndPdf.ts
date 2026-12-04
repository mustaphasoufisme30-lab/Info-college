import { jsPDF } from 'jspdf';
import type { ExerciseQuestion, Lesson, NiveauClasse, Student } from '../types';
import { PROF_NAME, SITE_NAME, isAnswerCorrect } from './collegeLogic';

export const PHOTO_LOAD_ERROR_MESSAGE =
  "Impossible d'exporter le PDF pour le moment. Réessaie.";

export async function compressImageToBase64(
  file: File,
  maxWidth = 600,
  quality = 0.78
): Promise<{ dataUrl: string; sizeKb: number; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire le fichier image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Le fichier choisi n'est pas une image valide."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas non disponible.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const sizeKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
        if (sizeKb > 700) {
          const smaller = canvas.toDataURL(mimeType, 0.55);
          resolve({
            dataUrl: smaller,
            sizeKb: Math.max(1, Math.round((smaller.length * 3) / 4 / 1024)),
            mimeType,
          });
          return;
        }
        resolve({ dataUrl, sizeKb, mimeType });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export async function readSmallPdfAsDataUrl(
  file: File,
  maxKb = 650
): Promise<{ dataUrl: string; sizeKb: number }> {
  const sizeKb = Math.round(file.size / 1024);
  if (sizeKb > maxKb) {
    throw new Error(
      `Ce fichier PDF fait ${sizeKb} Ko (limite Firestore : ${maxKb} Ko). Compresse-le ou utilise un lien URL.`
    );
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier PDF.'));
    reader.onload = () => {
      resolve({ dataUrl: String(reader.result || ''), sizeKb });
    };
    reader.readAsDataURL(file);
  });
}

export function splitResumeParagraphs(text: string): string[] {
  return (text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function extractResumeImagesForPdf(lesson: Lesson): string[] {
  if (
    lesson.resumePDF_URL &&
    (lesson.resumeFileType === 'image' || lesson.resumePDF_URL.startsWith('data:image/'))
  ) {
    return [lesson.resumePDF_URL];
  }
  return [];
}

function sanitizePdfText(text: string): string {
  return (text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function downloadResumePdf(params: {
  schoolName: string;
  lessonTitle: string;
  niveau: NiveauClasse;
  matiere?: string;
  resumeText: string;
  images?: string[];
  lang?: 'fr' | 'ar' | 'en';
}): Promise<void> {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const maxWidth = pageWidth - margin * 2;

  // Header band
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(SITE_NAME, margin, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    sanitizePdfText(`${params.schoolName}  |  ${PROF_NAME}`),
    margin,
    20
  );

  let y = 40;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(sanitizePdfText(params.lessonTitle), maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const subtitle = `Niveau : ${params.niveau}${params.matiere ? `  |  Matière : ${params.matiere}` : ''}`;
  doc.text(subtitle, margin, y);
  y += 10;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setTextColor(31, 41, 55);
  doc.setFontSize(11);
  const paragraphs = splitResumeParagraphs(params.resumeText);
  for (const para of paragraphs) {
    const clean = sanitizePdfText(para);
    if (!clean) continue;
    const lines = doc.splitTextToSize(clean, maxWidth);
    if (y + lines.length * 6 > 275) {
      doc.addPage();
      y = 20;
    }
    doc.text(lines, margin, y);
    y += lines.length * 6 + 4;
  }

  for (const imgUrl of params.images ?? []) {
    if (imgUrl.startsWith('data:image/')) {
      try {
        if (y > 190) {
          doc.addPage();
          y = 20;
        }
        const fmt = imgUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
        doc.addImage(imgUrl, fmt, margin, y, maxWidth, 80);
        y += 88;
      } catch {
        // Ignore unrenderable images
      }
    }
  }

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`${SITE_NAME} — ${PROF_NAME}`, margin, 288);

  const safeFile = sanitizePdfText(params.lessonTitle).replace(/[^A-Za-z0-9_-]+/g, '_') || 'resume';
  doc.save(`Resume_${params.niveau}_${safeFile}.pdf`);
}

export function downloadExercisePdf(params: {
  schoolName: string;
  lessonTitle: string;
  niveau: NiveauClasse;
  questions: ExerciseQuestion[];
}): void {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const maxWidth = pageWidth - margin * 2;

  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`${SITE_NAME} — Fiche Exercice`, margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(sanitizePdfText(`${params.schoolName} | ${PROF_NAME} | ${params.niveau}`), margin, 19);

  let y = 38;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(doc.splitTextToSize(sanitizePdfText(params.lessonTitle), maxWidth), margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  params.questions.forEach((q, idx) => {
    const qLines = doc.splitTextToSize(
      `Q${idx + 1} (${q.points} pts) : ${sanitizePdfText(q.question)}`,
      maxWidth
    );
    if (y + qLines.length * 6 + 18 > 275) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.text(qLines, margin, y);
    y += qLines.length * 6 + 2;

    doc.setFont('helvetica', 'normal');
    if (q.choix.length > 0) {
      for (const c of q.choix) {
        doc.text(`   [  ] ${sanitizePdfText(c)}`, margin, y);
        y += 6;
      }
    } else {
      doc.text('   Réponse : ______________________________________________', margin, y);
      y += 7;
    }
    y += 4;
  });

  const safeFile = sanitizePdfText(params.lessonTitle).replace(/[^A-Za-z0-9_-]+/g, '_') || 'exercice';
  doc.save(`Exercice_${params.niveau}_${safeFile}.pdf`);
}

export function downloadEvaluationPdf(params: {
  schoolName: string;
  student: Student | null;
  lessonTitle: string;
  niveau: NiveauClasse;
  questions: ExerciseQuestion[];
  studentAnswers: Record<string, string>;
  scoreSur20: number;
  date: string;
}): void {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const maxWidth = pageWidth - margin * 2;

  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`${SITE_NAME} — Relevé d'Évaluation`, margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(sanitizePdfText(`${params.schoolName} | ${PROF_NAME}`), margin, 20);

  let y = 40;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  const studentLine = params.student
    ? `Élève : ${params.student.prenom} ${params.student.nom} (${params.student.classe} - ${params.student.groupe})`
    : `Niveau : ${params.niveau}`;
  doc.text(sanitizePdfText(studentLine), margin, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(
    sanitizePdfText(`Leçon : ${params.lessonTitle}  |  Date : ${params.date}  |  Note : ${params.scoreSur20} / 20`),
    margin,
    y
  );
  y += 12;

  params.questions.forEach((q, idx) => {
    const ans = params.studentAnswers[q.id] ?? '(sans réponse)';
    const ok = isAnswerCorrect(q, ans);
    const lines = doc.splitTextToSize(
      `Q${idx + 1}. ${sanitizePdfText(q.question)}`,
      maxWidth
    );
    if (y + lines.length * 6 + 18 > 275) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(lines, margin, y);
    y += lines.length * 6 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(ok ? 21 : 185, ok ? 128 : 28, ok ? 61 : 28);
    doc.text(
      sanitizePdfText(`Réponse élève : ${ans} (${ok ? 'Correct' : 'Incorrect'})`),
      margin + 4,
      y
    );
    y += 6;
    if (!ok) {
      doc.setTextColor(71, 85, 105);
      doc.text(sanitizePdfText(`Bonne réponse : ${q.bonneReponse}`), margin + 4, y);
      y += 6;
    }
    y += 3;
  });

  const safeStudent = params.student
    ? sanitizePdfText(`${params.student.nom}_${params.student.prenom}`).replace(/[^A-Za-z0-9_-]+/g, '_')
    : params.niveau;
  doc.save(`Evaluation_${safeStudent}_${params.scoreSur20}sur20.pdf`);
}
