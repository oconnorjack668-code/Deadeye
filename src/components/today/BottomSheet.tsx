// src/components/today/BottomSheet.tsx
// A sheet from the bottom of the screen for the train-together screens (D12):
// a named dialog, focus moved into it, Escape and the backdrop close it, and
// focus goes back to whatever opened it.
'use client';

import React, { useEffect, useId, useRef, type ReactNode } from 'react';

export function BottomSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 md:items-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className="max-h-[85vh] w-full max-w-md overflow-auto rounded-t-2xl border border-zinc-800 bg-zinc-950 p-5 outline-none md:rounded-2xl"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-700" aria-hidden="true" />
        <h2 id={id} className="text-xl font-black text-white">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
