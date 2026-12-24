'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
type UserRole = 'collaborator' | 'delegator';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    lastName: '',
    firstNames: '',
    phone: '',
    email: '',
    profession: '',
    password: '',
    role: 'collaborator' as UserRole,
    acceptTerms: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !form.lastName.trim() ||
      !form.firstNames.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.phone.trim() ||
      !form.profession.trim()
    ) {
      setError('Veuillez remplir tous les champs obligatoires pour continuer.');
      return;
    }

    if (!form.acceptTerms) {
      setError("Veuillez accepter les conditions d'utilisation.");
      return;
    }

    const normalizedPhone = form.phone.replace(/\s+/g, '').trim();

    setLoading(true);
    try {
      const res = await fetch('/api/identity/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          lastName: form.lastName.trim(),
          firstNames: form.firstNames.trim(),
          phone: normalizedPhone,
          email: form.email.trim(),
          profession: form.profession.trim(),
          password: form.password,
          role: form.role,
          acceptTerms: form.acceptTerms,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (Array.isArray(data?.errors) && data.errors.length > 0) {
          const formatted = data.errors
            .map(
              (err: { field?: string; messages?: string[] }) =>
                `${err.field ?? 'champ'}: ${(err.messages ?? []).join(', ')}`
            )
            .join(' | ');
          setError(formatted);
        } else {
          setError(data?.message || data?.title || `Erreur inscription (${res.status}).`);
        }
        return;
      }

      router.push('/profile/complete');
    } catch {
      setError("Impossible de contacter le serveur d'inscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#0091EA] mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </Link>

          <h1 className="text-3xl font-extrabold text-slate-900">Inscrivez-vous ici</h1>
          <p className="text-sm text-slate-500 mt-2 max-w-sm">
            Devenez l&apos;un des incontournables dans votre domaine
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <Image
              src="/images/3d-rocket-register.png"
              alt="Illustration inscription fusée TaskD"
              width={320}
              height={320}
              className="w-72 sm:w-80 h-auto object-contain"
             />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">Nom</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  placeholder="Ex. HESSANON"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">Prénoms</label>
                <input
                  type="text"
                  value={form.firstNames}
                  onChange={(e) => setForm({ ...form, firstNames: e.target.value })}
                  placeholder="Ex. Jim"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Téléphone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+22961000000"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nom@domaine.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Profession</label>
              <input
                type="text"
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                placeholder="Ex. Expert en cybersécurité"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Rôle</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0091EA]"
              >
                <option value="collaborator">Collaborateur</option>
                <option value="delegator">Délégateur</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Mot de passe</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0091EA]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
                className="rounded border-slate-300 text-[#0091EA] focus:ring-[#0091EA]"
              />
              <span>J&apos;accepte les conditions d&apos;utilisation</span>
            </label>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading ? 'Inscription...' : 'Continuer'}
            </button>

            <p className="text-center text-xs text-slate-500 pt-1">
              Déjà inscrit?{' '}
              <Link href="/login" className="text-[#0091EA] font-semibold hover:underline">
                Connectez-vous ici
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}