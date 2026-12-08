// src/app/(app)/train/session/done/SessionDoneActions.tsx
// Done for today and Go again, the same size and weight (spec D12 part 4). On a
// player's first session they carry D2's markers, so the first-result funnel
// still counts players who came in through the Today session.
'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { track } from '@/lib/events';

const BUTTON =
  'flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-500/70 text-base font-semibold text-zinc-100 hover:bg-zinc-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500';

export function SessionDoneActions({ againHref, first }: { againHref: string; first: boolean }) {
  useEffect(() => {
    if (first) track('first_result_seen');
  }, [first]);

  return (
    <div className="flex gap-3">
      <Link href="/dashboard" className={BUTTON}>
        Done for today
      </Link>
      <Link href={againHref} className={BUTTON} onClick={() => first && track('first_result_go_again')}>
        <RotateCcw className="h-5 w-5" aria-hidden="true" /> Go again
      </Link>
    </div>
  );
}
