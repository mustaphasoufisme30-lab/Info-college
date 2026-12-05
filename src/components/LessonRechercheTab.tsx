import { useEffect, useState } from 'react';
import {
  Download,
  FileUp,
  Trash2,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import type { Lesson, School } from '../types';
import {
  compressImageToBase64,
  readSmallPdfAsDataUrl,
} from '../utils/mediaAndPdf';
import { useLanguage } from '../context/LanguageContext';

interface LessonRechercheTabProps {
  lesson: Lesson;
  school: School | null;
  isProfMode: boolean;
  onUpdateLesson: (lessonId: string, patch: Partial<Lesson>) => Promise<void>;
}

export function LessonRechercheTab({
  lesson,
  isProfMode,
  onUpdateLesson,
}: LessonRechercheTabProps) {
  const { t } = useLanguage();

  const [draftText, setDraftText] = useState(
    (lesson as any).recherche || ''
  );
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savingManual, setSavingManual] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDraftText((lesson as any).recherche || '');
    setUploadStatus(null);
    setUploadError(null);
    setConfirmDelete(false);
  }, [lesson.id]);

  // ===== 1. FICHIER / IMAGE - COPIÉ DU RÉSUMÉ QUI MARCHE =====
  const handleManualFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadStatus(null);
    setSavingManual(true);

    try {
      if (file.type === 'application/pdf') {
        const { dataUrl, sizeKb } = await readSmallPdfAsDataUrl(file);
        await onUpdateLesson(lesson.id, {
          recherche_URL: dataUrl,
          rechercheFileName: file.name,
          rechercheFileType: 'pdf',
          statut: 'publie',
        } as any);
        setUploadStatus(
          `PDF « ${file.name} » (${sizeKb} Ko) enregistré dans Firestore et visible par les élèves !`
        );
      } else if (file.type.startsWith('image/')) {
        const { dataUrl, sizeKb } = await compressImageToBase64(file, 1000, 0.75);
        await onUpdateLesson(lesson.id, {
          recherche_URL: dataUrl,
          rechercheFileName: file.name,
          rechercheFileType: 'image',
          statut: 'publie',
        } as any);
        setUploadStatus(
          `Image « ${file.name} » (${sizeKb} Ko) enregistrée dans Firestore et visible par les élèves !`
        );
      } else {
        setUploadError(
          'Sélectionne uniquement un fichier PDF ou une image (JPG, PNG, WebP).'
        );
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Erreur lors de l'import du fichier."
      );
    } finally {
      setSavingManual(false);
      e.target.value = '';
    }
  };

  const handleRemoveManualFile = async () => {
    setSavingManual(true);
    try {
      await onUpdateLesson(lesson.id, {
        recherche_URL: '',
        rechercheFileName: '',
        rechercheFileType: '',
      } as any);
      setUploadStatus('Fichier supprimé.');
    } finally {
      setSavingManual(false);
    }
  };

  // ===== 2. TEXTE - COPIÉ DU RÉSUMÉ =====
  const handlePublishRecherche = async () => {
    if (!draftText.trim() && !(lesson as any).recherche_URL) {
      setUploadError(
        'Écris la recherche (ou importe un document) avant de publier.'
      );
      return;
    }
    setPublishing(true);
    setUploadError(null);
    try {
      await onUpdateLesson(lesson.id, {
        recherche: draftText.trim(),
        statut: 'publie',
      } as any);
      setUploadStatus(
        '✅ Recherche enregistrée ! Tous les élèves de ce niveau la voient immédiatement.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveDraft = async () => {
    setPublishing(true);
    try {
      await onUpdateLesson(lesson.id, {
        recherche: draftText,
      } as any);
      setUploadStatus('Brouillon de la recherche sauvegardé dans Firestore.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeletePermanently = async () => {
    setDeleting(true);
    setUploadError(null);
    setUploadStatus(null);
    try {
      await onUpdateLesson(lesson.id, {
        recherche: '',
        recherche_URL: '',
        rechercheFileName: '',
        rechercheFileType: '',
      } as any);
      setDraftText('');
      setConfirmDelete(false);
      setUploadStatus('🗑️ La recherche a été supprimée définitivement.');
    } catch {
      setUploadError('Impossible de supprimer la recherche dans Firestore.');
    } finally {
      setDeleting(false);
    }
  };

  const rechercheUrl = (lesson as any).recherche_URL || '';
  const rechercheTexte = (lesson as any).recherche || '';
  const rechercheFileName = (lesson as any).rechercheFileName || '';
  const rechercheFileType = (lesson as any).rechercheFileType || '';

  const hasPublished =
    lesson.statut === 'publie' &&
    (Boolean(rechercheTexte.trim()) || Boolean(rechercheUrl));

  return (
    <div className="space-y-8 w-full min-w-0">
      <section className="w-full max-w-[800px] mx-auto bg-white rounded-[16px] border border-slate-200/90 shadow-sm p-5 overflow-x-hidden box-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-[22px] sm:text-[26px] font-extrabold text-[#1E3A8A] leading-snug">
              🔍 Recherche
            </h3>
            <p className="text-[13px] font-semibold text-[#6B7280] mt-1">
              {lesson.niveau} · {lesson.matiere || 'Informatique'}
            </p>
          </div>
        </div>

        {uploadStatus && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-700 flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-[1px]" />
            <span>{uploadStatus}</span>
          </div>
        )}
        {uploadError && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-700"
          >
            ⚠️ {uploadError}
          </div>
        )}

        {/* ===== PARTIE PROF ===== */}
        {isProfMode && (
          <div className="space-y-4 mb-5 pb-5 border-b border-slate-100">
            <label className="block text-sm font-bold text-slate-700">
              ✍️ Texte de la recherche
            </label>
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="✍️ Écris la recherche ici... Ex : Cherche 3 exemples d'algorithmes dans la vie quotidienne..."
              rows={5}
              className="w-full rounded-xl border border-slate-300 p-3 text-[15px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-[10px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer transition-colors">
                <FileUp className="w-4 h-4" />
                📎 Joindre Fichier / Image
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handleManualFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={publishing}
                className="px-4 py-[10px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-sm font-bold disabled:opacity-60"
              >
                💾 Brouillon
              </button>

              <button
                type="button"
                onClick={handlePublishRecherche}
                disabled={publishing || savingManual}
                className="px-4 py-[10px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-60 inline-flex items-center gap-2"
              >
                {publishing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {publishing ? 'Enregistrement...' : '✅ Enregistrer / Publier'}
              </button>

              {(rechercheTexte || rechercheUrl) && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="px-4 py-[10px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-bold inline-flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" /> Supprimer
                </button>
              )}
            </div>

            {savingManual && (
              <p className="text-sm font-bold text-blue-600">
                ⏳ Enregistrement du fichier...
              </p>
            )}

            {confirmDelete && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm font-bold text-rose-700">
                  Tu veux vraiment supprimer la recherche ?
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2 rounded-lg bg-white border text-sm font-bold"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleDeletePermanently}
                    disabled={deleting}
                    className="px-3 py-2 rounded-lg bg-rose-600 text-white text-sm font-bold disabled:opacity-60"
                  >
                    {deleting ? 'Suppression...' : 'Oui, supprimer'}
                  </button>
                </div>
              </div>
            )}

            {rechercheUrl && (
              <div className="rounded-xl bg-slate-50 border p-3 flex items-center justify-between gap-3">
                <span className="text-sm font-bold truncate">
                  📎 {rechercheFileName || 'Fichier joint'}
                </span>
                <button
                  onClick={handleRemoveManualFile}
                  className="text-sm font-bold text-rose-600 shrink-0"
                >
                  Retirer fichier
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===== PARTIE ÉLÈVE - AFFICHAGE ===== */}
        {!hasPublished ? (
          <div className="rounded-[16px] bg-[#FFFBEB] border border-[#FDE68A] p-6 text-center">
            <div className="text-5xl mb-3">🔍💻</div>
            <p className="text-lg font-extrabold text-[#1E3A8A]">
              Pas encore de recherche
            </p>
            <p className="text-sm text-[#6B7280] mt-1">
              {isProfMode
                ? 'Écris la recherche ou joins un fichier, puis publie.'
                : 'Ton professeur n’a pas encore publié de recherche pour cette leçon.'}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {rechercheTexte && (
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800">
                {rechercheTexte}
              </p>
            )}

            {rechercheUrl &&
              (rechercheFileType === 'pdf' ? (
                <a
                  href={rechercheUrl}
                  download={rechercheFileName || 'recherche.pdf'}
                  className="inline-flex items-center gap-2 px-4 py-[10px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
                >
                  <Download className="w-4 h-4" />
                  Télécharger {rechercheFileName || 'le fichier'}
                </a>
              ) : (
                <div className="space-y-2">
                  <img
                    src={rechercheUrl}
                    alt="Recherche"
                    className="w-full rounded-xl border border-slate-200"
                  />
                  <a
                    href={rechercheUrl}
                    download={rechercheFileName || 'recherche.png'}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    <Download className="w-4 h-4" /> Télécharger l’image
                  </a>
                </div>
              ))}
          </div>
        )}
      </section>
    </div>
  );
  }
