'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, User, Wallet, Calendar, Star, Paperclip } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ApplyButton } from '@/components/ApplyButton';
import {
  getOpenTask,
  formatDate,
  skillName,
  LEVEL_LABELS,
  type OpenTaskDetail,
} from '@/lib/tasks';

export default function TaskOfferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [task, setTask] = useState<OpenTaskDetail | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getOpenTask(id)
      .then(setTask)
      .catch((e) => setError((e as Error).message));
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Link>

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error === 'Erreur inattendue' ? 'Offre introuvable' : error}
          </p>
        )}
        {!task && !error && <p className="text-xs text-slate-400">Chargement…</p>}

        {task && (
          <>
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center text-xl font-extrabold shrink-0">
                  {task.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <h1 className="text-lg font-extrabold text-slate-900">{task.name}</h1>
                    <p className="text-[11px] text-slate-400 mt-0.5">Offre : {task.offerName}</p>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">{task.description}</p>

                  <div>
                    <p className="text-xs font-bold text-slate-800 mb-2">Compétences voulues</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#E6F4FD] text-[11px] font-medium text-[#0091EA]">
                        Niveau : {LEVEL_LABELS[task.requiredLevel]}
                      </span>
                      {task.skills.map((skill) => (
                        <span
                          key={skillName(skill)}
                          className="px-3 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600"
                        >
                          {skillName(skill)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-8 text-xs">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400">Délégueur de tâche</p>
                        <p className="font-bold text-slate-800">{task.delegator.name}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400">Budget</p>
                        <p className="font-bold text-slate-800">
                          {task.currency} {task.minBudget.toLocaleString('fr-FR')} -{' '}
                          {task.maxBudget.toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400">Deadline de tâche</p>
                        <p className="font-bold text-slate-800">{formatDate(task.deadline)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <ApplyButton
                      taskId={task.id}
                      alreadyApplied={task.alreadyApplied}
                      disabled={task.placesLeft < 1 || task.quiz !== null}
                      className="px-12"
                    />
                    <span className="text-[11px] text-slate-400">
                      {task.placesLeft} place{task.placesLeft > 1 ? 's' : ''} restante
                      {task.placesLeft > 1 ? 's' : ''}
                    </span>
                  </div>

                  {task.quiz !== null && (
                    <p className="text-[11px] text-amber-600">
                      Cette tâche demande un quiz : il sera disponible dans une prochaine version.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
              <div className="lg:col-span-3 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
                <div className="flex items-center gap-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Notes et avis de collaboration
                  </h2>
                  <span className="text-xs text-slate-400">({task.delegator.reviewsCount} avis)</span>
                  {task.delegator.rating !== null && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {task.delegator.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                {task.delegator.reviewsCount === 0 && (
                  <p className="mt-4 text-xs text-slate-500">Aucun avis pour le moment</p>
                )}
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-100">
                <h2 className="text-base font-extrabold text-slate-900 mb-4">Pièces jointes</h2>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Paperclip className="w-3.5 h-3.5 text-[#0091EA]" />
                  <span>
                    {task.filesCount === 0
                      ? 'Aucune pièce jointe'
                      : `${task.filesCount} pièce${task.filesCount > 1 ? 's' : ''} jointe${
                          task.filesCount > 1 ? 's' : ''
                        }`}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}