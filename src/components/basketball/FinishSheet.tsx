// src/components/basketball/FinishSheet.tsx
// The "Finish session" sheet: date, type, minutes, effort (RPE) and how good it
// felt, then Save. Taken out of the shot logger (basketball/new) so the Today
// session runner (train/session, D12) asks the same questions the same way.
'use client';

import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

export const SESSION_TYPES = [
  { value: 'shooting', label: 'Shooting' },
  { value: 'skills', label: 'Skills' },
  { value: 'ball-handling', label: 'Ball handling' },
  { value: 'footwork', label: 'Footwork' },
  { value: 'scrimmage', label: 'Scrimmage' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'game', label: 'Game' },
  { value: 'mixed', label: 'Mixed' },
];

export interface FinishValues {
  sessionDate: string;
  sessionType: string;
  durationMinutes: number;
  intensityRpe: number;
  quality: number;
  notes: string;
}

export function FinishSheet({
  summary,
  values,
  onChange,
  error,
  saving,
  onSave,
  onClose,
}: {
  /** One line on what is being saved, e.g. "18/25 shots (72%) across 3 drills" */
  summary: string;
  values: FinishValues;
  onChange: (next: Partial<FinishValues>) => void;
  error: string | null;
  saving: boolean;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60">
      <div role="dialog" aria-modal="true" aria-labelledby="finish-sheet-title" className="w-full max-w-md rounded-t-2xl md:rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="finish-sheet-title" className="text-lg font-black text-white">
            Finish session
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center text-zinc-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        {error && (
          <Alert variant="error" title="Check this">
            {error}
          </Alert>
        )}
        <p className="text-sm text-zinc-300">{summary}</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={values.sessionDate}
            onChange={(e) => onChange({ sessionDate: e.target.value })}
            aria-label="Session date"
            className="rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
          <select
            value={values.sessionType}
            onChange={(e) => onChange({ sessionType: e.target.value })}
            aria-label="Session type"
            className="rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm text-white"
          >
            {SESSION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <label className="block">
          <span className="text-xs font-semibold uppercase text-zinc-400">Duration (minutes)</span>
          <input
            inputMode="numeric"
            value={values.durationMinutes}
            onChange={(e) => onChange({ durationMinutes: Number(e.target.value) || 0 })}
            className="mt-1 w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-white"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase text-zinc-400">Intensity RPE {values.intensityRpe}/10</span>
          <input
            type="range"
            min={1}
            max={10}
            value={values.intensityRpe}
            onChange={(e) => onChange({ intensityRpe: Number(e.target.value) })}
            className="mt-2 w-full accent-orange-500"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase text-zinc-400">How good was the session? {values.quality}/5</span>
          <input
            type="range"
            min={1}
            max={5}
            value={values.quality}
            onChange={(e) => onChange({ quality: Number(e.target.value) })}
            className="mt-2 w-full accent-orange-500"
          />
        </label>
        <textarea
          value={values.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder="Notes (optional)"
          aria-label="Notes (optional)"
          className="w-full h-16 rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm text-white"
        />
        <Button variant="primary" size="lg" className="w-full" isLoading={saving} onClick={onSave}>
          Save session
        </Button>
      </div>
    </div>
  );
}
