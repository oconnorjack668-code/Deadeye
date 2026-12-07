// src/components/basketball/LevelProgress.tsx
// "Level 2 Rookie · 40 XP to Level 3" and its bar, shared by the first-session
// result (D2) and the Today session's finished screen (D12). No new XP rules:
// the numbers come from loadAchievements.
import React from 'react';

export interface LevelProgressData {
  level: number;
  tier: string;
  progress: number;
  toNext: number;
  /** The player's XP in all, shown on the right when given */
  xp?: number;
}

export function LevelProgress({ level, tier, progress, toNext, xp }: LevelProgressData) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="text-white">
          <span className="font-black">Level {level}</span> {tier}
          {/* With the XP total on the right, "to next level" sits under the level */}
          {xp !== undefined && toNext > 0 && (
            <span className="block text-zinc-400 tabular-nums">
              {toNext} XP to Level {level + 1}
            </span>
          )}
        </p>
        {xp === undefined && toNext > 0 && (
          <p className="text-zinc-400 tabular-nums">
            {toNext} XP to Level {level + 1}
          </p>
        )}
        {xp !== undefined && (
          <p className="text-zinc-400">
            <span className="text-xl font-black text-white tabular-nums">{xp}</span> XP
          </p>
        )}
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800"
        role="progressbar"
        aria-label={`Level ${level} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <div className="h-full rounded-full bg-orange-500" style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }} />
      </div>
    </>
  );
}
