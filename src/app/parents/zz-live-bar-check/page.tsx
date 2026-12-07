// TEMP local check for D13 (delete before commit)
import React from 'react';
import { BottomNav } from '@/components/layout/BottomNav';
import { QuickLog } from '@/components/layout/QuickLog';

export default function Page() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <main className="flex-1 flex flex-col overflow-hidden pb-[calc(5rem+var(--live-bar-h,0px))] md:pb-0">
        <div className="p-4 space-y-3">
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="rounded-2xl border border-zinc-800 p-4">Row {i + 1}</div>
          ))}
          <p>End of page</p>
        </div>
      </main>
      <QuickLog />
      <BottomNav />
    </div>
  );
}
