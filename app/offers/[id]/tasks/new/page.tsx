'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Check, UploadCloud } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { SuccessModal } from '@/components/SuccessModal';
import { listSkills, type Skill } from '@/lib/tasks';
import { createTask, LEVEL_OPTIONS, type RequiredLevel } from '@/lib/offers';
import Image from 'next/image';
type Step = 1 | 2 | 3 | 4;

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

export default function TaskWizardPage() {
  const router = useRouter();
  const params = useParams();
  const offerId = String(params?.id ?? params?.offerId ?? '');

  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Étape 1
  const [taskName, setTaskName] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [deadline, setDeadline] = useState('');

  // Étape 3
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [level, setLevel] = useState<RequiredLevel>('intermediate');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');

  useEffect(() => {
    listSkills().then(setSkills).catch(() => setError('Impossible de charger les compétences.'));
  }, []);

  const stepTitles: Record<Step, string> = {
    1: 'Déchargez vous de vos tâches et confier les à des collaborateurs',
    2: 'Faites parvenir des pièces jointes nécessaires à votre collaborateur',
    3: 'Trouvez le bon collaborateur qu’il vous faut !',
    4: 'Jauger le niveau de vos futurs collaborateurs pour faire le bon choix !',
  };

  const stepsMeta = [
    { num: 1, label: 'Tâches' },
    { num: 2, label: 'Pièces jointes' },
    { num: 3, label: 'Compétences' },
    { num: 4, label: 'Tests' },
  ];

  const toggleSkill = (id: string) => {
    setSelectedSkillIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const skillLabel = (id: string) => skills.find((s) => s.id === id)?.name ?? id;

  // Retourne un message d'erreur, ou '' si l'étape est valide
  function validateStep(s: Step): string {
    if (s === 1) {
      const name = taskName.trim();
      const desc = taskDesc.trim();
      if (name.length < 5 || name.length > 120) return 'Le nom de la tâche doit contenir entre 5 et 120 caractères.';
      if (desc.length < 30 || desc.length > 5000) return 'La description doit contenir entre 30 et 5 000 caractères.';
      if (!deadline) return 'Choisissez une deadline.';
      if (deadline < tomorrow()) return 'La deadline doit être au plus tôt demain.';
    }
    if (s === 3) {
      if (selectedSkillIds.length < 1 || selectedSkillIds.length > 8) return 'Choisissez entre 1 et 8 compétences.';
      const min = Number(budgetMin);
      const max = Number(budgetMax);
      if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < 1) {
        return 'Les budgets doivent être des nombres entiers supérieurs à 0.';
      }
      if (min >= max) return 'Le budget minimum doit être inférieur au budget maximum.';
    }
    return '';
  }

  function goNext(from: Step, to: Step) {
    const message = validateStep(from);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setStep(to);
  }

  function goTo(to: Step) {
    setError('');
    setStep(to);
  }

  async function handleFinish() {
    for (const s of [1, 3] as Step[]) {
      const message = validateStep(s);
      if (message) {
        setStep(s);
        setError(message);
        return;
      }
    }
    setError('');
    setSubmitting(true);
    try {
      await createTask(offerId, {
        name: taskName.trim(),
        description: taskDesc.trim(),
        deadline,
        minBudget: Number(budgetMin),
        maxBudget: Number(budgetMax),
        requiredLevel: level,
        skillIds: selectedSkillIds,
        publish: true,
      });
      setShowSuccessModal(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setTaskName('');
    setTaskDesc('');
    setDeadline('');
    setSelectedSkillIds([]);
    setLevel('intermediate');
    setBudgetMin('');
    setBudgetMax('');
    setError('');
    setStep(1);
  }

  const errorBlock = error && (
    <p role="alert" className="text-xs text-rose-600">
      {error}
    </p>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-lg leading-snug">
          {stepTitles[step]}
        </h1>

        {/* Stepper horizontal */}
        <div className="mt-8 mb-10 flex flex-wrap items-center gap-6 border-b border-slate-200 pb-3">
          {stepsMeta.map((s) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => goTo(s.num as Step)}
                className={`inline-flex items-center gap-2 text-xs font-bold pb-2 -mb-3.5 border-b-2 transition-colors cursor-pointer ${
                  done || current
                    ? 'text-emerald-600 border-emerald-500'
                    : 'text-slate-400 border-transparent'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm flex items-center justify-center text-[10px] ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : current
                      ? 'bg-emerald-200 text-emerald-700'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : ''}
                </span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* ÉTAPE 1 : TÂCHES */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden bg-[#0091EA]">
              <Image
                src="/images/step1-colleagues.jpg"
                alt="Collaborateurs TaskD"
                width={1200}
                height={384}
                className="w-full h-96 object-cover"
              />
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Donnez un nom à la tâche
                </label>
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Ex : Maquette des écrans"
                  className="w-full px-4 py-3 rounded-lg border border-[#0091EA] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Décrivez un peu plus la tâche à faire
                </label>
                <textarea
                  rows={5}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Décrivez le travail attendu (30 caractères minimum)"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed"
                />
                <p className="mt-1 text-[11px] text-slate-400 text-right">{taskDesc.trim().length} / 5000</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Deadline</label>
                <input
                  type="date"
                  min={tomorrow()}
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm"
                />
              </div>

              {errorBlock}

              <button
                type="button"
                onClick={() => goNext(1, 2)}
                className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Suivant
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : PIÈCES JOINTES (pas encore branchée) */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 space-y-8">
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[260px]">
              <UploadCloud className="w-10 h-10 text-slate-300 mb-3" />
              <p className="text-base font-extrabold text-slate-900">Pièces jointes</p>
              <p className="text-xs text-slate-500 mt-2 max-w-sm">
                L&apos;envoi de fichiers (jpg, png, pdf, docx, ppt) sera disponible dans une prochaine version.
                Vous pouvez passer à l&apos;étape suivante.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-md ml-auto">
              <button
                type="button"
                onClick={() => goTo(1)}
                className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer"
              >
                Précédent
              </button>
              <button
                type="button"
                onClick={() => goTo(3)}
                className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer"
              >
                Suivant
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : COMPÉTENCES & BUDGET */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="rounded-xl overflow-hidden bg-[#0091EA]">
              <Image
                src="/images/step3-woman.jpg"
                alt="Compétences recherchées"
                width={600}
                height={384}
                className="w-full h-96 object-cover"
              />
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Compétences recherchées
                </label>
                <div className="p-2.5 rounded-lg border border-[#0091EA] flex flex-wrap gap-2 min-h-[44px]">
                  {selectedSkillIds.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      {skillLabel(id)}
                      <button
                        type="button"
                        onClick={() => toggleSkill(id)}
                        aria-label={`Retirer ${skillLabel(id)}`}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => toggleSkill(sk.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        selectedSkillIds.includes(sk.id)
                          ? 'bg-[#E6F4FD] text-[#0091EA]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {sk.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Niveau</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as RequiredLevel)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm bg-white"
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">Budjet alloué</label>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-3 rounded-lg bg-[#334155] text-white text-xs font-bold">XOF</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="Minimum"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                  />
                  <span className="text-xs text-slate-500">à</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="Maximum"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              {budgetMin && budgetMax && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Plage du budget</span>
                  <span className="font-extrabold text-slate-900">
                    XOF {Number(budgetMin).toLocaleString('fr-FR')} - {Number(budgetMax).toLocaleString('fr-FR')}
                  </span>
                </div>
              )}

              {errorBlock}

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => goTo(2)}
                  className="py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => goNext(3, 4)}
                  className="py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-sm font-semibold cursor-pointer"
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ÉTAPE 4 : TESTS (quiz pas encore disponible) */}
        {step === 4 && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 sm:p-8 space-y-6">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-6 text-center">
              <p className="text-base font-extrabold text-slate-900">Quiz de compétences</p>
              <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto">
                Le quiz est facultatif et sera disponible dans une prochaine version. Vous pouvez publier votre
                tâche dès maintenant.
              </p>
            </div>

            {errorBlock}

            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => goTo(3)}
                className="px-10 py-3 rounded-lg border border-[#0091EA]/60 text-[#0091EA] text-sm font-semibold hover:bg-[#E6F4FD] cursor-pointer"
              >
                Précédent
              </button>
              <button
                type="button"
                onClick={handleFinish}
                disabled={submitting}
                className="px-14 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Publication…' : 'Terminer'}
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <SuccessModal
        open={showSuccessModal}
        icon="medal"
        title="Félicitation"
        description="Vous venez de créer une tâche. Continuer à optimiser votre travail en créant encore plus de tâche"
        actions={[
          {
            label: 'Ajouter une tâche',
            variant: 'primary',
            onClick: () => {
              setShowSuccessModal(false);
              resetForm();
            },
          },
          {
            label: 'Ajouter une offre',
            variant: 'secondary',
            onClick: () => router.push('/offers/create'),
          },
          {
            label: 'Plus tard',
            variant: 'outline',
            onClick: () => router.push('/offers'),
          },
        ]}
      />
    </div>
  );
}