'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, Wallet, Layers, MoreHorizontal, Users } from 'lucide-react';
import { AppNavbar } from '@/components/AppNavbar';
import { Footer } from '@/components/Footer';
import {
  listMyOffers,
  OFFER_STATUS_LABELS,
  type MyOffer,
  type OfferStatus,
} from '@/lib/offers';
import { formatDate } from '@/lib/tasks';

const PAGE_SIZE = 5;

const STATUS_FILTERS: { value: OfferStatus | ''; label: string }[] = [
  { value: '', label: 'Toutes' },
  { value: 'waiting', label: 'En attente' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'finished', label: 'Terminées' },
];

export default function MyOffersPage() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [status, setStatus] = useState<OfferStatus | ''>('');
  const [offers, setOffers] = useState<MyOffer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await listMyOffers({
          q: debouncedQuery,
          status: status || undefined,
          page,
          pageSize: PAGE_SIZE,
        });
        if (cancelled) return;
        setOffers((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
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
  }, [debouncedQuery, status, page]);
  
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <AppNavbar mode="delegator" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 max-w-md leading-snug">
            Ajoutez encore plus d&apos;offres et optimisez vos projets
          </h1>

          <Link
            href="/offers/create"
            className="px-7 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold transition-colors text-center shrink-0"
          >
            Poster une offre
          </Link>
        </div>

        {/* Recherche */}
        <div className="mt-7 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Recherche votre offre"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0091EA]"
          />
        </div>

        {/* Filtres de statut */}
        <div className="mt-5 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                status === f.value ? 'bg-slate-200 text-slate-900' : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-6 text-xs text-rose-600">
            {error}
          </p>
        )}

        {/* Liste des offres */}
        <div className="mt-8 space-y-5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-2xl p-6 shadow-xs border border-slate-100 flex flex-col md:flex-row justify-between gap-6 hover:border-[#0091EA]/40 transition-colors"
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="w-16 h-16 rounded-xl bg-[#E6F4FD] text-[#0091EA] flex items-center justify-center text-xl font-extrabold shrink-0">
                  {offer.name.charAt(0).toUpperCase()}
                </div>
                <div className="space-y-2.5">
                  <Link
                    href={`/offers/${offer.id}`}
                    className="text-base font-extrabold text-slate-900 hover:text-[#0091EA]"
                  >
                    {offer.name}
                  </Link>
                  {offer.description && (
                    <p className="text-xs text-slate-500 leading-relaxed max-w-xl">{offer.description}</p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-2.5 py-1 rounded-full bg-[#E6F4FD] text-[11px] font-medium text-[#0091EA]">
                      {OFFER_STATUS_LABELS[offer.status] ?? 'Statut inconnu'}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600">
                      <Users className="w-3 h-3" />
                      {offer.applicationsCount} candidature{offer.applicationsCount > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex md:flex-col justify-between items-end shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                    <Wallet className="w-4 h-4 text-slate-500" />
                    <span>
                      {offer.currency} {offer.minBudget.toLocaleString('fr-FR')} -{' '}
                      {offer.maxBudget.toLocaleString('fr-FR')}
                    </span>
                  </div>
                  <Link
                    href={`/offers/${offer.id}`}
                    aria-label="Voir le détail de l'offre"
                    className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-[#0091EA] hover:text-[#0091EA]"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Link>
                </div>

                <div className="space-y-1.5 text-left md:text-right mt-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Deadline de tâche</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    {offer.nextDeadline ? formatDate(offer.nextDeadline) : '—'}
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 pt-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      tâche{offer.tasksCount > 1 ? 's' : ''}: {String(offer.tasksCount).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!loading && !error && offers.length === 0 && (
          <div className="mt-10 text-center space-y-4">
            <p className="text-xs text-slate-500">Vous n&apos;avez aucune offre pour le moment.</p>
            <Link
              href="/offers/create"
              className="inline-block px-7 py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] text-white text-xs font-semibold"
            >
              Poster une offre
            </Link>
          </div>
        )}

        {loading && <p className="mt-8 text-center text-xs text-slate-400">Chargement…</p>}

        {!loading && offers.length < total && (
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