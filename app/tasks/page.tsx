'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Wallet, Calendar, User } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import { ApplyButton } from '@/components/ApplyButton';
import {
  listOpenTasks,
  listSkills,
  formatBudget,
  formatDate,
  skillName,
  LEVEL_LABELS,
  type OpenTask,
  type Skill,
} from '@/lib/tasks';

const PAGE_SIZE = 10;

export default function BrowseTasksPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [tasks, setTasks] = useState<OpenTask[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Attend 300 ms après la dernière frappe avant de chercher
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    listSkills().then(setSkills).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await listOpenTasks({
          q: debouncedSearch,
          skillIds: selectedSkillIds,
          page,
          pageSize: PAGE_SIZE,
        });
        if (cancelled) return;
        setTasks((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
        setTotal(res.total);
        setError('');
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, selectedSkillIds, page]);
  
  const toggleSkill = (id: string) => {
    setSelectedSkillIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
    setPage(1);
  };

  const clearSkills = () => {
    setSelectedSkillIds([]);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="collaborator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-md leading-snug">
          Faites vous remarquer dès le premier instant et prenez le devant
        </h1>

        <div className="mt-6 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Recherche votre offre"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs"
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={clearSkills}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              selectedSkillIds.length === 0 ? 'bg-slate-200 text-slate-900' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            Tout
          </button>
          {skills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => toggleSkill(skill.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedSkillIds.includes(skill.id)
                  ? 'bg-slate-200 text-slate-900'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {skill.name}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-6 text-xs text-rose-600">
            {error}
          </p>
        )}

        <div className="mt-8 space-y-5">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row justify-between gap-6"
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="w-16 h-16 rounded-xl bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center text-xl font-extrabold shrink-0">
                  {task.name.charAt(0).toUpperCase()}
                </div>
                <div className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900">{task.name}</h2>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-xl line-clamp-3">
                    {task.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F4FD] text-[10px] font-medium text-[#0091EA]">
                      {LEVEL_LABELS[task.requiredLevel]}
                    </span>
                    {task.skills.map((skill) => (
                      <span
                        key={skillName(skill)}
                        className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-medium text-slate-600"
                      >
                        {skillName(skill)}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-start gap-3">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="px-8 py-2 rounded-lg border border-[#0091EA]/60 text-[#0091EA] hover:bg-[#E6F4FD] text-xs font-semibold transition-colors"
                    >
                      Voir plus
                    </Link>
                    <ApplyButton taskId={task.id} />
                  </div>
                </div>
              </div>

              <div className="shrink-0 space-y-3 text-left md:text-right border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <div className="flex items-center md:justify-end gap-1.5 text-xs font-extrabold text-slate-900">
                  <Wallet className="w-4 h-4 text-slate-500" />
                  <span>{formatBudget(task)}</span>
                </div>

                <div>
                  <p className="flex items-center md:justify-end gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Deadline de tâche</span>
                  </p>
                  <p className="text-xs font-bold text-slate-800">{formatDate(task.deadline)}</p>
                </div>

                <div>
                  <p className="flex items-center md:justify-end gap-1 text-[11px] text-slate-400">
                    <User className="w-3.5 h-3.5" />
                    <span>Délégueur de tâche</span>
                  </p>
                  <p className="text-xs font-bold text-slate-800">{task.delegatorName}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!loading && !error && tasks.length === 0 && (
          <p className="mt-8 text-center text-xs text-slate-500">
            Aucune offre ne correspond à votre recherche
          </p>
        )}

        {loading && <p className="mt-8 text-center text-xs text-slate-400">Chargement…</p>}

        {!loading && tasks.length < total && (
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              className="text-xs font-bold text-slate-800 underline hover:text-[#0091EA] cursor-pointer"
            >
              Voir plus ...
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}