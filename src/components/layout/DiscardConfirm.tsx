// src/components/layout/DiscardConfirm.tsx
// "Discard this session? Nothing will be saved." with Keep session (focused
// first, the safe choice) and Discard. Shared by the live session bar's
// "Still training?" and the session runner's Discard session (D13).
'use client';

import React, { useEffect, useId, useRef } from 'react';

const OUTLINE =
  'inline-flex h-11 items-center justify-center rounded-xl border border-zinc-500/70 px-2 text-sm font-semibold text-zinc-100 hover:bg-zinc-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500';

export function DiscardConfirm({ onKeep, onDiscard, className = '' }: { onKeep: () => void; onDiscard: () => void; className?: string }) {
  const id = useId();
  const keepRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    keepRef.current?.focus();
  }, []);

  return (
    <div role="group" aria-labelledby={id} className={className}>
      <p id={id} className="text-base font-bold text-white">
        Discard this session?
      </p>
      <p className="text-sm text-zinc-300">Nothing will be saved.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button ref={keepRef} type="button" onClick={onKeep} className={OUTLINE}>
          Keep session
        </button>
        <button type="button" onClick={onDiscard} className={OUTLINE}>
          Discard
        </button>
      </div>
    </div>
  );
}
