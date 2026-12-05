import { useEffect, useState } from 'react';
import { Download, FileUp, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';
import type { Lesson, School } from '../types';
import { compressImageToBase64, readSmallPdfAsDataUrl } from '../utils/mediaAndPdf';

interface Props {
  lesson: Lesson;
  school: School | null;
  isProfMode: boolean;
  onUpdateLesson: (lessonId: string, patch: Partial<Lesson>) => Promise<void>;
}

export function LessonRechercheTab({ lesson, isProfMode, onUpdateLesson }: Props) {
  const [draftText, setDraftText] = useState((lesson as any).recherche || '');
  const [pendingFileUrl, setPendingFileUrl] = useState('');
  const [pendingFileName, setPendingFileName] = useState('');
  const [pendingFileType, setPendingFileType] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraftText((lesson as any).recherche || '');
    setPendingFileUrl(''); setPendingFileName(''); setPendingFileType('');
    setStatus(null); setError(null);
  }, [lesson.id]);

  // 1. JOINDRE = JUSTE PREVIEW, PAS D'ENREGISTREMENT
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const input = e.currentTarget;
    if (!file) return;
    setError(null); setStatus(null);
    try {
      if (file.type === 'application/pdf') {
        const { dataUrl } = await readSmallPdfAsDataUrl(file);
        setPendingFileUrl(dataUrl); setPendingFileName(file.name); setPendingFileType('pdf');
        setStatus(`PDF « ${file.name} » prêt. Touche Enregistrer pour publier.`);
      } else if (file.type.startsWith('image/')) {
        const { dataUrl } = await compressImageToBase64(file, 1000, 0.75);
        setPendingFileUrl(dataUrl); setPendingFileName(file.name); setPendingFileType('image');
        setStatus(`Image « ${file.name} » prête. Touche Enregistrer pour publier.`);
      } else {
        setError('Choisis un PDF ou une image JPG / PNG.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur fichier.');
    } finally {
      input.value = '';
    }
  };

  // 2. ENREGISTRER = TEXTE + FICHIER ENSEMBLE
  const handlePublish = async () => {
    const finalUrl = pendingFileUrl || (lesson as any).recherche_URL || '';
    const finalName = pendingFileName || (lesson as any).rechercheFileName || '';
    const finalType = pendingFileType || (lesson as any).rechercheFileType || '';
    if (!draftText.trim() && !finalUrl) {
      setError('Écris la recherche ou joins un fichier avant de publier.');
      return;
    }
    setSaving(true); setError(null);
    try {
      await onUpdateLesson(lesson.id, {
        recherche: draftText.trim(),
        recherche_URL: finalUrl,
        rechercheFileName: finalName,
        rechercheFileType: finalType,
        statut: 'publie',
      } as any);
      setPendingFileUrl(''); setPendingFileName(''); setPendingFileType('');
      setStatus('✅ Recherche enregistrée ! Tous les élèves la voient.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur enregistrement.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    await onUpdateLesson(lesson.id, { recherche: '', recherche_URL: '', rechercheFileName: '', rechercheFileType: '' } as any);
    setDraftText(''); setStatus('Recherche supprimée.');
  };

  const url = (lesson as any).recherche_URL || '';
  const texte = (lesson as any).recherche || '';
  const fileName = (lesson as any).rechercheFileName || '';
  const fileType = (lesson as any).rechercheFileType || '';
  const hasPublished = lesson.statut === 'publie' && (Boolean(texte.trim()) || Boolean(url));

  return (
    <div className="space-y-8 w-full">
      <section className="w-full max-w-[800px] mx-auto bg-white rounded-[16px] border p-5">
        <h3 className="text-[22px] font-extrabold text-[#1E3A8A]">🔍 Recherche</h3>
        {status && <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-700 flex gap-2"><CheckCircle2 className="w-5 h-5"/> {status}</div>}
        {error && <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">⚠️ {error}</div>}

        {isProfMode && (
          <div className="space-y-3 mt-4 pb-5 border-b">
            <textarea value={draftText} onChange={(e) => setDraftText(e.target.value)} placeholder="✍️ Écris la recherche ici..." rows={5} className="w-full rounded-xl border p-3 text-[15px]" />
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer"><FileUp className="w-4 h-4"/> 📎 Joindre Fichier / Image<input type="file" accept="application/pdf,image/*" onChange={handleFileChange} className="hidden" /></label>
              <button onClick={handlePublish} disabled={saving} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold disabled:opacity-60 inline-flex gap-2">{saving ? <RefreshCw className="w-4 h-4 animate-spin"/> : <CheckCircle2 className="w-4 h-4"/>} {saving ? 'Enregistrement...' : '✅ Enregistrer / Publier'}</button>
              {(texte || url) && <button onClick={handleDelete} className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-sm font-bold flex gap-1"><Trash2 className="w-4 h-4"/> Supprimer</button>}
            </div>
            {pendingFileUrl && pendingFileType === 'image' && <img src={pendingFileUrl} className="w-full rounded-xl border" alt="Aperçu" />}
            {pendingFileUrl && pendingFileType === 'pdf' && <p className="text-sm font-bold">📎 {pendingFileName} prêt à publier</p>}
          </div>
        )}

        {!hasPublished ? (
          <div className="rounded-[16px] bg-[#FFFBEB] border border-[#FDE68A] p-6 text-center mt-4"><div className="text-5xl mb-3">🔍💻</div><p className="text-lg font-extrabold text-[#1E3A8A]">Pas encore de recherche</p><p className="text-sm text-slate-500 mt-1">{isProfMode ? 'Écris ou joins, puis publie.' : 'Ton professeur n’a pas encore publié de recherche.'}</p></div>
        ) : (
          <div className="space-y-4 mt-4">
            {texte && <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{texte}</p>}
            {url && (fileType === 'pdf' ? <a href={url} download={fileName || 'recherche.pdf'} className="inline-flex gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold"><Download className="w-4 h-4"/> Télécharger {fileName}</a> : <img src={url} className="w-full rounded-xl border" alt="Recherche" />)}
          </div>
        )}
      </section>
    </div>
  );
    }
