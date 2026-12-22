'use client';

import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Wallet, Layers } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ScoreGauge } from '@/components/ScoreGauge';
import {
  getMyOffer,
  listCandidates,
  CANDIDATE_STATUS_LABELS,
  type Candidate,
  type OfferDetail,
  type OfferTask,
} from '@/lib/offers';
import { decideApplication } from '@/lib/applications';
import { formatDate, LEVEL_LABELS } from '@/lib/tasks';

function CandidateCard({
  taskId,
  task,
  candidate,
  onDecided,
}: {
  taskId: string;
  task: OfferTask;
  candidate: Candidate;
  onDecided: () => void;
}) {
  const [mode, setMode] = useState<'idle' | 'accept' | 'reject'>('idle');
  const [amount, setAmount] = useState(String(task.minBudget));
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const fullName = `${candidate.firstNames} ${candidate.lastName}`;
  const initials = `${candidate.firstNames.charAt(0)}${candidate.lastName.charAt(0)}`.toUpperCase();
  const placesFull = task.selectedCount >= task.placesCount;

  async function submit(body: Parameters<typeof decideApplication>[2]) {
    setBusy(true);
    setError('');
    try {
      await decideApplication(taskId, candidate.collaboratorId, body);
      setMode('idle');
      onDecided();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function confirmAccept() {
    const value = Number(amount);
    if (!Number.isInteger(value) || value < task.minBudget || value > task.maxBudget) {
      setError(
        `Le montant doit être un entier entre ${task.minBudget.toLocaleString('fr-FR')} et ${task.maxBudget.toLocaleString('fr-FR')}.`,
      );
      return;
    }
    submit({ status: 'selected', agreedAmount: value });
  }

  function confirmReject() {
    const text = reason.trim();
    submit({ status: 'rejected', ...(text ? { rejectionReason: text } : {}) });
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-xl bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center text-base font-extrabold">
              {initials}
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">{fullName}</h3>
              <p className="text-[11px] text-slate-500">{candidate.title ?? 'Profil non précisé'}</p>
              <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                {CANDIDATE_STATUS_LABELS[candidate.status] ?? candidate.status}
              </span>
            </div>
          </div>

          {candidate.quizScore !== null && <ScoreGauge score={candidate.quizScore} size="sm" />}
        </div>

        {candidate.motivationMessage && (
          <p className="text-xs text-slate-500 leading-relaxed mt-4">{candidate.motivationMessage}</p>
        )}

        <p className="text-[11px] text-slate-400 mt-3">Candidature du {formatDate(candidate.appliedAt)}</p>
        {candidate.agreedAmount !== null && (
          <p className="text-xs font-bold text-slate-800 mt-1">
            Montant convenu : XOF {candidate.agreedAmount.toLocaleString('fr-FR')}
          </p>
        )}
      </div>

      {candidate.status === 'sent' && mode === 'idle' && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setError('');
              setMode('reject');
            }}
            className="py-2.5 rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
          >
            Refuser
          </button>
          <button
            type="button"
            disabled={placesFull}
            onClick={() => {
              setError('');
              setMode('accept');
            }}
            className="py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            Accepter
          </button>
        </div>
      )}

      {candidate.status === 'sent' && placesFull && mode === 'idle' && (
        <p className="mt-2 text-[11px] text-slate-400">Toutes les places de cette tâche sont attribuées.</p>
      )}

      {mode === 'accept' && (
        <div className="mt-5 space-y-3">
          <label className="block text-xs font-bold text-slate-800">
            Montant convenu (XOF), entre {task.minBudget.toLocaleString('fr-FR')} et{' '}
            {task.maxBudget.toLocaleString('fr-FR')}
          </label>
          <input
            type="number"
            min={task.minBudget}
            max={task.maxBudget}
            step={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="py-2.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={confirmAccept}
              className="py-2.5 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {busy ? 'Envoi…' : 'Confirmer'}
            </button>
          </div>
        </div>
      )}

      {mode === 'reject' && (
        <div className="mt-5 space-y-3">
          <label className="block text-xs font-bold text-slate-800">Motif du refus (facultatif)</label>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs"
          />
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="py-2.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={confirmReject}
              className="py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {busy ? 'Envoi…' : 'Confirmer le refus'}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-[11px] text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function OfferDetailDelegatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [offer, setOffer] = useState<OfferDetail | null>(null);
  const [activeTaskId, setActiveTaskId] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [includeRejected, setIncludeRejected] = useState(false);
  const [error, setError] = useState('');
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    let active = true;

    getMyOffer(id)
      .then((data) => {
        if (!active) return;
        setOffer(data);
        setActiveTaskId((current) => current || data.tasks[0]?.id || '');
        setError('');
      })
      .catch((e) => {
        if (active) setError((e as Error).message);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!activeTaskId) return;
    let active = true;

    listCandidates(id, activeTaskId, includeRejected)
      .then((data) => {
        if (!active) return;
        setCandidates(data);
        setError('');
      })
      .catch((e) => {
        if (active) setError((e as Error).message);
      })
      .finally(() => {
        if (active) setLoadingCandidates(false);
      });

    return () => {
      active = false;
    };
  }, [id, activeTaskId, includeRejected]);
  const activeTask = offer?.tasks.find((t) => t.id === activeTaskId) ?? offer?.tasks[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {error && (
          <p role="alert" className="mb-6 text-xs text-rose-600">
            {error}
          </p>
        )}
        {!offer && !error && <p className="text-xs text-slate-400">Chargement…</p>}

        {offer && (
          <>
            <div className="flex justify-end mb-8">
              <Link
                href={`/offers/${offer.id}/tasks/new`}
                className="px-7 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold text-center"
              >
                Ajouter une tâche
              </Link>
            </div>

            {/* Résumé de l'offre */}
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-16 h-16 rounded-xl bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center text-xl font-extrabold shrink-0">
                    {offer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-lg font-extrabold text-slate-900">{offer.name}</h1>
                    {offer.description && (
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{offer.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 shrink-0">
                  <Wallet className="w-4 h-4 text-slate-500" />
                  <span>
                    {offer.currency} {offer.minBudget.toLocaleString('fr-FR')} -{' '}
                    {offer.maxBudget.toLocaleString('fr-FR')}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-8 text-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400">Prochaine deadline</p>
                    <p className="font-bold text-slate-800">
                      {offer.nextDeadline ? formatDate(offer.nextDeadline) : '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-500" />
                  <div>
                    <p className="text-[10px] text-emerald-600">tâches disponibles:</p>
                    <p className="font-bold text-slate-800">
                      {String(offer.availableTasksCount).padStart(2, '0')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {offer.tasks.length === 0 && (
              <p className="mt-10 text-center text-xs text-slate-500">
                Cette offre n&apos;a pas encore de tâche. Ajoutez-en une pour recevoir des candidatures.
              </p>
            )}

            {/* Onglets des tâches */}
            {offer.tasks.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-b border-slate-200">
                {offer.tasks.map((task) => {
                  const active = task.id === activeTask?.id;
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => setActiveTaskId(task.id)}
                      className={`pb-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                        active
                          ? 'text-[#0091EA] border-[#0091EA]'
                          : 'text-slate-400 border-transparent hover:text-slate-700'
                      }`}
                    >
                      {task.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Carte de la tâche active */}
            {activeTask && (
              <div className="mt-6 bg-white rounded-2xl p-6 border border-[#0091EA] shadow-xs flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-2.5 flex-1">
                  <h2 className="text-base font-extrabold text-slate-900">{activeTask.name}</h2>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-xl">{activeTask.description}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F4FD] text-[10px] font-medium text-[#0091EA]">
                      {LEVEL_LABELS[activeTask.requiredLevel]}
                    </span>
                    {activeTask.skills.map((sk) => (
                      <span
                        key={sk.id}
                        className="px-2.5 py-0.5 rounded-full border border-[#0091EA]/40 text-[#0091EA] text-[10px] font-medium"
                      >
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 space-y-2 md:text-right">
                  <div className="flex items-center md:justify-end gap-2 text-xs font-extrabold text-slate-900">
                    <Wallet className="w-4 h-4 text-slate-500" />
                    <span>
                      XOF {activeTask.minBudget.toLocaleString('fr-FR')} -{' '}
                      {activeTask.maxBudget.toLocaleString('fr-FR')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Deadline de tâche</p>
                  <p className="text-xs font-bold text-slate-800">{formatDate(activeTask.deadline)}</p>
                  <p className="text-[11px] text-slate-500">
                    {activeTask.selectedCount} / {activeTask.placesCount} place
                    {activeTask.placesCount > 1 ? 's' : ''} attribuée{activeTask.selectedCount > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}

            {/* Candidats */}
            {activeTask && (
              <>
                <div className="mt-8 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Candidats ({activeTask.applicationsCount})
                  </h3>
                  <label className="flex items-center gap-2 text-[11px] text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeRejected}
                      onChange={(e) => setIncludeRejected(e.target.checked)}
                    />
                    Afficher les candidatures refusées
                  </label>
                </div>

                {loadingCandidates && <p className="mt-4 text-xs text-slate-400">Chargement…</p>}

                {!loadingCandidates && candidates.length === 0 && (
                  <p className="mt-6 text-center text-xs text-slate-500">Aucune candidature pour le moment</p>
                )}

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {candidates.map((cand) => (
                    <CandidateCard
                      key={cand.collaboratorId}
                      taskId={activeTask.id}
                      task={activeTask}
                      candidate={cand}
                      onDecided={() => {
                        setLoadingCandidates(true);
                        setError('');
                        setRefreshKey((k) => k + 1);
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}