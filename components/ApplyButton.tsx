'use client';

import { useState } from 'react';
import { ApiError } from '@/lib/api';
import { applyToTask } from '@/lib/applications';

type Props = {
  taskId: string;
  alreadyApplied?: boolean;
  disabled?: boolean;
  className?: string;
};

export function ApplyButton({ taskId, alreadyApplied = false, disabled = false, className = '' }: Props) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>(alreadyApplied ? 'done' : 'idle');
  const [error, setError] = useState('');

  async function onClick() {
    setState('loading');
    setError('');
    try {
      await applyToTask(taskId);
      setState('done');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setState('done'); // déjà postulé
        return;
      }
      setError((err as Error).message);
      setState('idle');
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={state !== 'idle' || disabled}
        className={`px-9 py-2 rounded-lg bg-[#0091EA] hover:bg-[#0077C2] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer ${className}`}
      >
        {state === 'done' ? 'Candidature envoyée' : state === 'loading' ? 'Envoi…' : 'Postuler'}
      </button>
      {error && (
        <p role="alert" className="mt-1.5 text-[11px] text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}