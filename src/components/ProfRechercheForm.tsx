import { useEffect, useState } from 'react';
import { X, Save, FileText, Paperclip, Image as ImageIcon } from 'lucide-react';
import type { Lesson, NiveauClasse } from '../types';
import {
  CLASSES,
  PROF_RECHERCHE_TIP,
  formatNiveauOptionLabel,
} from '../utils/collegeLogic';

interface ProfRechercheFormProps {
  lessons: Lesson[];
  initialLesson?: Lesson | null;
  initialClasse?: NiveauClasse | null;
  onSave: (lessonId: string, rechercheUrl: string, extra?: { texte: string; fichierNom: string; fichierData: string }) => Promise<void>;
  onClose: () => void;
}

export function ProfRechercheForm({
  lessons,
  initialLesson,
  initialClasse,
  onSave,
  onClose,
}: ProfRechercheFormProps) {
  const defaultClasse: NiveauClasse =
    initialLesson?.classe ?? initialClasse ?? lessons[0]?.classe ?? '1APIC';

  const [selectedClasse, setSelectedClasse] = useState<NiveauClasse>(defaultClasse);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLesson?.id ?? '');

  // Texte + Fichier seulement - PLUS DE LIEN
  const [texteInput, setTexteInput] = useState<string>('');
  const [fichier, setFichier] = useState<File | null>(null);
  const [fichierData, setFichierData] = useState<string>('');
  const [fichierNom, setFichierNom] = useState<string>('');

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const lessonsForClasse = lessons.filter(
    (l) => (l.classe || l.niveau) === selectedClasse
  );

  useEffect(() => {
    if (lessonsForClasse.length === 0) {
      setSelectedLessonId('');
      return;
    }
    const stillValid = lessonsForClasse.some((l) => l.id === selectedLessonId);
    if (!stillValid) {
      const first = lessonsForClasse[0];
      setSelectedLessonId(first.id);
    }
  }, [selectedClasse, lessons]);

  const handleLessonChange = (nextId: string) => {
    setSelectedLessonId(nextId);
    setError(null);
  };

  // Quand on choisit un fichier / image
  const handleFichierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFichier(f);
    setError(null);
    if (!f) {
      setFichierData('');
      setFichierNom('');
      return;
    }
    setFichierNom(f.name);
    const reader = new FileReader();
    reader.onload = () => {
      setFichierData(String(reader.result || ''));
    };
    reader.readAsDataURL(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedLessonId) {
      setError('Choisis une leçon pour ce niveau (ou crée d’abord une leçon pour cette année).');
      return;
    }

    // Il faut au moins : texte OU fichier
    const aTexte = texteInput.trim() !== '';
    const aFichier = !!fichier;

    if (!aTexte && !aFichier) {
      setError('⚠️ Il faut mettre au moins : un texte, OU un fichier / image !');
      return;
    }

    setSaving(true);
    try {
      await onSave(selectedLessonId, '', {
        texte: texteInput.trim(),
        fichierNom: fichierNom,
        fichierData: fichierData,
      });
      onClose();
    } catch {
      setError("Impossible d'enregistrer la recherche dans Firestore.");
    } finally {
      setSaving(false);
    }
  };

  const isImage = fichierNom.match(/\.(jpg|jpeg|png|webp|gif)$/i);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prof-recherche-form-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-xl w-full p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="prof-recherche-form-title"
              className="font-display text-xl font-extrabold text-slate-900"
            >
              ➕ Ajouter une Recherche
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Une recherche = 1 leçon + 1 niveau + <b>texte OU fichier</b>. Il faut au moins 1 des 2.
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer le formulaire de recherche"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm font-bold text-rose-700"
          >
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="recherche-niveau-select"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                🎒 Choisir le niveau
              </label>
              <select
                id="recherche-niveau-select"
                value={selectedClasse}
                onChange={(e) => {
                  setSelectedClasse(e.target.value as NiveauClasse);
                  setError(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-sm font-semibold text-slate-900"
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {formatNiveauOptionLabel(c)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="recherche-lecon-select"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                📚 Choisir la leçon
              </label>
              <select
                id="recherche-lecon-select"
                value={selectedLessonId}
                onChange={(e) => handleLessonChange(e.target.value)}
                disabled={lessonsForClasse.length === 0}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-sm font-semibold text-slate-900 disabled:opacity-60"
              >
                {lessonsForClasse.length === 0 ? (
                  <option value="">Aucune leçon pour ce niveau</option>
                ) : (
                  lessonsForClasse.map((lesson, idx) => (
                    <option key={lesson.id} value={lesson.id}>
                      Leçon {idx + 1} — {lesson.titre}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* 1 - ZONE DE TEXTE */}
          <div className="space-y-2">
            <label
              htmlFor="recherche-texte-input"
              className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>✍️ Taper la recherche en texte</span>
            </label>
            <textarea
              id="recherche-texte-input"
              value={texteInput}
              onChange={(e) => {
                setTexteInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Ex : Faites une recherche sur la mise en page dans Word... Écrivez 10 lignes..."
              rows={5}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none text-sm font-medium text-slate-900"
            />
          </div>

          {/* 2 - UPLOAD FICHIER / IMAGE */}
          <div className="space-y-2">
            <label
              htmlFor="recherche-fichier-input"
              className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
            >
              <Paperclip className="w-3.5 h-3.5 text-purple-600" />
              <span>📎 Joindre un fichier ou une image</span>
            </label>
            <input
              id="recherche-fichier-input"
              type="file"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              onChange={handleFichierChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium text-slate-900 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white file:font-bold file:text-xs"
            />
            {fichier && (
              <div className="rounded-xl bg-purple-50 border border-purple-200 p-3">
                <p className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" /> ✅ Fichier choisi : {fichierNom}
                </p>
                {isImage && fichierData && (
                  <img src={fichierData} alt="Aperçu" className="w-full max-h-48 object-contain rounded-xl mt-2 bg-white border" />
                )}
              </div>
            )}
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900 leading-relaxed font-medium">
              💡 {PROF_RECHERCHE_TIP}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || lessonsForClasse.length === 0}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? 'Enregistrement…' : 'Enregistrer la recherche'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
