// Builds the D13 mockups (live session bar). Static HTML with the app's own Tailwind v4 classes and src/app/theme.css,
// so the builder can lift it. Lucide icons (ISC) inlined. Draft only. Made-up first names and numbers, no photo, no real player.
// Run: node 2026-12-07-live-session-bar-build.mjs   then shoot: WIDTH=<w> node 2026-12-07-today-session-shot.mjs <file.html>
import fs from 'node:fs';
import path from 'node:path';
import { ic as baseIc, LOGO, HERE } from './2026-11-22-polish-lib.mjs';

const X = { ...JSON.parse(fs.readFileSync(path.join(HERE, '2026-11-23-setup-icons.json'), 'utf8')), ...JSON.parse(fs.readFileSync(path.join(HERE, '2026-12-07-today-session-icons.json'), 'utf8')) };
function ic(name, cls = 'h-5 w-5', sw = 2, fill = false) {
  if (X[name]) return `<svg class="${cls}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${X[name]}</svg>`;
  return baseIc(name, cls, sw, fill);
}
const P = '2026-12-07-live-session-bar-';
const write = (name, html) => fs.writeFileSync(path.join(HERE, `${P}${name}.html`), html);

// Heights used by the layout maths (the real bar measures itself and sets --live-bar-h)
const BAR = 68; // the bar card
const EXTRA = 76; // card + the 8px above it in the tab strip = --live-bar-h

function doc({ title, theme = 'dark', body }) {
  const bg = theme === 'light' ? '#d4d4d8' : '#2a2a2e';
  return `<!doctype html>
<html lang="en-IE" data-theme="${theme}"><head><meta charset="utf-8"><title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Designer mockup D13 (live session bar), 2026-12-07. Draft only. Made-up first names and numbers, no real player, no photo.
     Built by ${P}build.mjs from the app's own Tailwind classes (src/, docs/design.md) and src/app/theme.css. Lucide icons (ISC) inlined. -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.11"></script>
<style type="text/tailwindcss">
@theme { --font-sans: 'Geist', ui-sans-serif, system-ui, sans-serif; --color-zinc-500:#8b8b94; --color-orange-600: oklch(55.3% 0.195 38.402); --color-emerald-600: oklch(50.8% 0.118 165.612); }
</style>
<link rel="stylesheet" href="../../../../src/app/theme.css">
<style>
  html,body{margin:0}
  body{background:${bg};font-family:'Geist',system-ui,sans-serif;color:var(--foreground);-webkit-font-smoothing:antialiased}
  .tabnum{font-variant-numeric:tabular-nums}
  /* The live dot: a ring grows and fades behind it (transform + opacity only). Still dot for reduced motion. */
  @keyframes live-pulse{0%{transform:scale(1);opacity:.6}70%,100%{transform:scale(2.7);opacity:0}}
  .live-dot{position:relative}
  .live-dot::after{content:'';position:absolute;inset:0;border-radius:9999px;background:inherit;animation:live-pulse 2.2s cubic-bezier(0.2,0,0,1) infinite}
  /* A countdown ended while the player was elsewhere: an orange edge fades in and out once (opacity only). */
  @keyframes bar-flash{0%{opacity:0}18%{opacity:1}100%{opacity:0}}
  .bar-flash::before{content:'';position:absolute;inset:-1px;z-index:1;pointer-events:none;border-radius:inherit;border:2px solid #ea580c;box-shadow:0 0 22px rgba(234,88,12,.45),inset 0 0 18px rgba(234,88,12,.18);opacity:0;animation:bar-flash 1.3s cubic-bezier(0.2,0,0,1) 1}
  .bar-flash.peak::before{animation:none;opacity:1}
  @media (prefers-reduced-motion: reduce){.live-dot::after{animation:none;opacity:0}.bar-flash::before{animation:none;opacity:0}.bar-flash.peak::before{opacity:1}}
</style></head>
<body>
${body}
</body></html>`;
}

/* ---------- shared chrome ---------- */
const board = (cols, w) => `<div class="flex flex-wrap items-start gap-6 p-6" style="width:${w}px">${cols.join('')}</div>`;
const col = (caption, inner, w = 390, tone = 'before') =>
  `<div style="width:${w}px"><p class="mb-2 min-h-[40px] text-sm font-semibold ${tone === 'after' ? 'text-orange-300' : 'text-zinc-300'}">${caption}</p>${inner}</div>`;

const header = () => `<header class="w-full border-b border-zinc-800/80 bg-zinc-950"><div class="flex h-16 items-center justify-between px-4">
  <div class="flex items-center gap-2.5"><img src="${LOGO}" class="rounded-full shadow-lg shadow-black/40" style="width:36px;height:36px" alt="Deadeye logo"><div class="flex flex-col"><span class="text-base font-black uppercase leading-none tracking-tight text-white">Deadeye</span><span class="mt-0.5 text-xs font-semibold uppercase leading-none tracking-wider text-red-400">Aim is earned</span></div></div>
  <div class="flex items-center gap-2"><span class="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/60 text-zinc-400">${ic('search', 'h-4 w-4')}</span>
  <span class="flex h-11 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3"><span class="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-xs font-bold text-zinc-100">S</span></span></div></div></header>`;

const TABS = [['Home', 'layout-dashboard'], ['Hoops', 'target'], ['Gym', 'dumbbell'], ['Train', 'calendar-check'], ['IQ', 'book-open']];
const tabsGrid = (active) => `<div class="grid grid-cols-5 px-1 pb-2 pt-1.5">${TABS.map(([l, i]) => `<div class="flex flex-col items-center justify-center rounded-xl py-1.5 ${l === active ? 'font-semibold text-red-500' : 'text-zinc-400'}">${ic(i, 'h-6 w-6')}<span class="mt-0.5 text-xs tracking-tight">${l}</span></div>`).join('')}</div>`;

/** The nav strip: the bar (if any) sits inside it, above the tab grid, so it stacks with the tabs whatever the safe area is. */
const dock = (barHtml, active = 'Home') =>
  `<div class="absolute inset-x-0 bottom-0 z-30 border-t border-zinc-800/90 bg-zinc-950">${barHtml ? `<div class="px-3 pt-2">${barHtml}</div>` : ''}${tabsGrid(active)}</div>`;

const fab = (offset) => `<div class="absolute right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-orange-600 text-white shadow-2xl ring-1 ring-black/20" style="bottom:${88 + offset}px">${ic('plus', 'h-7 w-7')}</div>`;

/** A phone. `scrolled` pins the page's last card to the bottom padding (the page scrolled to the end). */
function phone({ w = 390, h = 844, content, active = 'Home', barHtml = '', live = true, scrolled = false, crop = false, strip = null, offset = null }) {
  const off = offset ?? (live ? (strip ? 44 : EXTRA) : 0);
  const top = crop ? 0 : 65;
  return `<div class="relative overflow-hidden rounded-[24px] border border-zinc-700 bg-zinc-950" style="width:${w}px;height:${h}px" data-measure>
  ${crop ? '' : header()}
  <div class="absolute inset-x-0 overflow-hidden" style="top:${top}px;bottom:0">
    <div class="${scrolled ? 'absolute inset-x-0 bottom-0' : ''} px-4 pt-4" style="padding-bottom:${80 + off}px">${content}</div>
  </div>
  ${fab(off)}
  ${strip || dock(barHtml, active)}
</div>`;
}

/* ---------- the bar ---------- */
/** segs: array of ['done'|'cur'|'todo', fill 0..1 for cur]. */
function rail(segs) {
  return `<div class="absolute inset-x-3 top-[7px] flex gap-[3px]" aria-hidden="true">${segs.map(([s, f]) => {
    if (s === 'done') return '<span class="h-1 flex-1 rounded-full bg-zinc-200"></span>';
    if (s === 'cur') return `<span class="h-1 flex-1 overflow-hidden rounded-full bg-orange-600/30"><span class="block h-full rounded-full bg-orange-600" style="width:${Math.round((f ?? 1) * 100)}%"></span></span>`;
    return '<span class="h-1 flex-1 rounded-full bg-zinc-500"></span>';
  }).join('')}</div>`;
}
const ring = (frac) => {
  const r = 8, c = 2 * Math.PI * r;
  return `<svg class="h-5 w-5 flex-shrink-0 -rotate-90" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="${r}" fill="none" stroke="currentColor" stroke-width="2.5" class="text-zinc-600"/><circle cx="10" cy="10" r="${r}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="text-orange-400" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - frac)).toFixed(1)}"/></svg>`;
};
const dot = (on = true) => `<span class="${on ? 'live-dot bg-orange-600' : 'bg-zinc-400'} inline-block h-2 w-2 flex-shrink-0 rounded-full"></span>`;
const chip = (t) => `<span class="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-200">${ic('users', 'h-3 w-3', 2.5)} ${t}</span>`;

function bar({ title, segs, line2, timer, together = null, flash = false, peak = true, hint = '' }) {
  return `<a class="relative block overflow-hidden rounded-2xl border border-zinc-500/70 bg-zinc-900 shadow-lg shadow-black/30 ${flash ? 'bar-flash' + (peak ? ' peak' : '') : ''}" style="min-height:${BAR}px" ${hint ? `aria-label="${hint}"` : ''}>
  ${rail(segs)}
  <div class="flex items-center px-3 pb-2.5 pt-[17px]">
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2 text-sm font-semibold leading-5 text-white">${dot()}<span class="truncate">${title}</span>${together ? chip(together) : ''}</div>
      <div class="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm leading-5 text-zinc-300">${line2}</div>
    </div>
    <div class="flex flex-shrink-0 items-center gap-0.5 pl-3"><span class="${timer.length > 5 ? 'text-base' : 'text-xl'} font-black leading-none tracking-tight tabular-nums text-white">${timer}</span><span class="text-zinc-400">${ic('chevron-right', 'h-4 w-4')}</span></div>
  </div></a>`;
}
const L = (label, name, tail = '') => `<span class="flex-shrink-0 font-semibold text-white">${label}</span><span class="min-w-0 truncate">${name}</span>${tail ? `<span class="flex-shrink-0">· ${tail}</span>` : ''}`;
const restLine = (t, frac, count, name = '') => `${ring(frac)}<span class="flex-shrink-0 font-black tabular-nums text-orange-400">${t}</span><span class="flex-shrink-0">· ${count}</span>${name ? `<span class="min-w-0 truncate">· ${name}</span>` : ''}`;

function idleBar({ title, timer, segs }) {
  return `<div class="relative overflow-hidden rounded-2xl border border-zinc-500/70 bg-zinc-900 shadow-lg shadow-black/30">
  ${rail(segs)}
  <div class="px-3 pb-3 pt-[17px]">
    <div class="flex items-center gap-2"><div class="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold leading-5 text-white">${dot(false)}<span class="truncate">${title}</span></div><span class="text-xl font-black leading-none tracking-tight tabular-nums text-zinc-300">${timer}</span></div>
    <p class="mt-2.5 text-base font-bold text-white">Still training?</p>
    <p class="text-sm text-zinc-300">This session has been open for 3 h. Nothing is saved until you finish it.</p>
    <div class="mt-3 flex gap-2">
      <span class="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-orange-600 text-sm font-semibold text-white shadow-md shadow-orange-950/20">Keep going</span>
      <span class="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-zinc-500/70 text-sm font-semibold text-zinc-200">Finish</span>
      <span class="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-zinc-500/70 text-sm font-semibold text-zinc-200">Discard</span>
    </div>
  </div></div>`;
}

/* ---------- made-up data ---------- */
const S = {
  now: { title: 'Shooting and finishing', segs: [['done'], ['cur', 0.48], ['todo'], ['todo']], line2: L('Now:', '5-Spot Midrange', '12/25 shots'), timer: '12:41', hint: 'Back to your session, Shooting and finishing. 12 minutes. Now: 5-Spot Midrange, 12/25 shots.' },
  next: { title: 'Shooting and finishing', segs: [['done'], ['done'], ['todo'], ['todo']], line2: L('Next:', 'Drill 2 · Partner Minute Shooting'), timer: '19:03' },
  long: { title: 'Shooting and finishing', segs: [['done'], ['cur', 0.2], ['todo'], ['todo']], line2: L('Now:', 'Weak-Hand Layup Series', '4/30 shots'), timer: '1:12:41' },
  timed: { title: 'Handles and footwork', segs: [['done'], ['cur', 0.55], ['todo'], ['todo']], line2: restLine('0:18', 0.6, 'Round 2 of 3', 'Cone Weave Dribble'), timer: '9:27' },
  gymNext: { title: 'Strength workout', segs: [['done'], ['done'], ['cur', 0.5], ['todo'], ['todo']], line2: L('Next:', 'Squat', 'set 3 of 4'), timer: '24:10' },
  gymRest: { title: 'Strength workout', segs: [['done'], ['done'], ['cur', 0.5], ['todo'], ['todo']], line2: restLine('0:45', 0.5, 'Squat, set 3 of 4'), timer: '24:10' },
  gymOver: { title: 'Strength workout', segs: [['done'], ['done'], ['cur', 0.5], ['todo'], ['todo']], line2: `<span class="flex-shrink-0 font-semibold text-white">Rest over</span><span class="min-w-0 truncate">· Squat, set 3 of 4</span>`, timer: '25:02', flash: true },
  together: { title: 'Shooting and finishing', segs: [['done'], ['cur', 0.48], ['todo'], ['todo']], line2: L('Now:', '5-Spot Midrange', '12/25 shots'), timer: '12:41', together: '3 in' },
  joined: { title: 'Shooting and finishing', segs: [['done'], ['cur', 0.48], ['todo'], ['todo']], line2: `<span class="inline-flex items-center gap-1.5 truncate font-semibold text-white">${ic('user-plus', 'h-4 w-4 text-zinc-300')} Cian joined</span>`, timer: '12:46', together: '3 in' },
};

/* ---------- page content (made-up data, the app's own card classes) ---------- */
const card = (inner, cls = '') => `<div class="mb-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 ${cls}">${inner}</div>`;
const h1 = (t, sub = '') => `<h1 class="mb-4 text-xl font-black tracking-tight text-white">${t}${sub ? `<span class="ml-2 align-middle text-sm font-semibold text-zinc-400">${sub}</span>` : ''}</h1>`;
const label = (t) => `<div class="text-xs font-semibold uppercase tracking-wider text-zinc-400">${t}</div>`;
const tile = (n, l) => `<div class="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3"><div class="text-3xl font-black tabular-nums text-white">${n}</div><div class="text-sm text-zinc-400">${l}</div></div>`;
const orangeBtn = (t, icon) => `<div class="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 text-base font-semibold text-white shadow-md shadow-orange-950/20">${ic(icon, 'h-5 w-5', 2, true)} ${t}</div>`;
const rowLi = (a, b, c) => `<li class="flex min-h-11 items-center justify-between gap-3 py-2"><span class="min-w-0"><span class="block truncate text-sm font-semibold text-white">${a}</span><span class="block truncate text-sm text-zinc-400">${b}</span></span><span class="text-sm font-black tabular-nums text-zinc-300">${c}</span></li>`;

const todayPage = (cont = 'Continue session') => `${h1('Sam', 'Level 2 · Rookie')}
<div class="mb-4 rounded-2xl border border-orange-600/40 bg-gradient-to-br from-orange-600/15 to-transparent p-5">
  <div class="text-xs font-bold uppercase tracking-wider text-orange-300">Today</div>
  <div class="mt-2 text-xl font-black text-white">Shooting and finishing</div>
  <div class="mt-1 flex items-center gap-1.5 text-sm text-zinc-300">${ic('clock', 'h-4 w-4 text-zinc-400')} Drill 2 of 3 · started 13 min ago</div>
  ${orangeBtn(cont, 'play')}
</div>
<div class="mb-4 grid grid-cols-2 gap-3">${tile('3', 'Sessions this week')}${tile('142', 'Makes this week')}${tile('3', 'Day streak')}${tile('72', 'XP')}</div>
${card(`${label('This week')}<div class="mt-3 flex justify-between">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => `<div class="flex flex-col items-center gap-1.5"><span class="h-9 w-9 rounded-full ${i < 3 ? 'bg-orange-600/80' : 'bg-zinc-800'}"></span><span class="text-xs text-zinc-400">${d}</span></div>`).join('')}</div>`)}
${card(`${label('Recent')}<ul class="mt-1 divide-y divide-zinc-800">${rowLi('Shooting', 'Yesterday · 22 min', '18/25')}${rowLi('Handles', 'Sunday · 15 min', '3 drills')}</ul>`)}`;

const chips = (on) => `<div class="mb-3 flex gap-2 overflow-hidden">${['All Skills', 'Warm-Up', 'Shooting', 'Ball Handling', 'Finishing'].map((c) => `<span class="inline-flex h-9 flex-shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold ${c === on ? 'border-orange-600 bg-orange-600/10 text-white' : 'border-zinc-500/70 text-zinc-200'}">${c}</span>`).join('')}</div>`;
const drillRow = (n, m, reps, min, who) => `<li class="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><div class="truncate text-sm font-semibold text-white">${n}</div><div class="truncate text-sm text-zinc-400">${m}</div></div><span class="flex-shrink-0 rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-200">${who}</span></div><div class="mt-1 flex justify-between text-sm text-zinc-300"><span>${reps}</span><span class="tabular-nums">${min}</span></div></li>`;
const drillsPage = () => `${h1('Drill Library')}<p class="-mt-3 mb-3 text-sm text-zinc-400">168 drills with steps, cues and common mistakes</p>
<div class="mb-3 flex h-11 items-center gap-2 rounded-xl border border-zinc-500/70 bg-zinc-900/60 px-3 text-sm text-zinc-400">${ic('search', 'h-4 w-4')} Search drills</div>${chips('All Skills')}
<ul class="space-y-2">${drillRow('Ball Wraps', 'Ball Handling · stationary · Beginner', '3 x 20 wraps each direction', '4 min', 'Solo')}${drillRow('Behind-the-Back Series', 'Ball Handling · on the move · Intermediate', '3 x 4 trips', '8 min', 'Solo')}${drillRow('Chair Attack Combos', 'Ball Handling · change of direction · Advanced', '3 combos x 5 reps', '10 min', 'Solo')}${drillRow('Cone Weave Dribble', 'Ball Handling · on the move · Beginner', '4 trips up and back', '8 min', 'Solo')}${drillRow('Dribble Knockout', 'Ball Handling · ball security · Beginner', '3 rounds', '8 min', 'Team')}</ul>`;

const infoRow = (a, b) => `<div class="flex items-center justify-between py-2 text-sm"><span class="text-xs font-semibold uppercase tracking-wider text-zinc-400">${a}</span><span class="font-semibold text-white">${b}</span></div>`;
const profilePage = () => `${card(`<div class="flex items-center gap-3"><span class="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-700 text-xl font-black text-zinc-100">S</span><div><div class="text-xl font-black text-white">Sam</div><div class="text-sm text-zinc-300">Level 2 · Rookie · 72 XP</div></div></div><div class="mt-3 grid grid-cols-3 gap-2 text-center"><div><div class="text-2xl font-black tabular-nums text-white">3</div><div class="text-sm text-zinc-400">day streak</div></div><div><div class="text-2xl font-black tabular-nums text-white">1/33</div><div class="text-sm text-zinc-400">badges</div></div><div><div class="text-2xl font-black tabular-nums text-white">60%</div><div class="text-sm text-zinc-400">6 makes</div></div></div>`)}
${card(`<div class="flex items-center justify-between">${label('Player info')}<span class="text-sm font-semibold text-zinc-300 underline underline-offset-2">Edit</span></div><div class="mt-1 divide-y divide-zinc-800">${infoRow('Position', 'G')}${infoRow('Dominant hand', 'Right')}${infoRow('Training', '3 sessions · 1 workout')}${infoRow('Plan', 'Free')}</div>`)}
${card(`<div class="flex items-center justify-between"><div><div class="text-base font-bold text-white">Settings</div><div class="text-sm text-zinc-400">Avatar, privacy, email, notifications, sounds, units</div></div>${ic('chevron-right', 'h-5 w-5 text-zinc-400')}</div>`)}
<p class="pb-2 text-center text-sm text-zinc-400 underline underline-offset-2">Privacy policy · Terms of use</p>`;

const hoopsPage = () => `${h1('Hoops')}
${card(`${label('Last session')}<div class="mt-1 text-xl font-black text-white">Shooting and finishing</div><div class="text-sm text-zinc-300">Yesterday · 18 of 25 shots went in</div>`)}
${card(`${label('Recent')}<ul class="mt-1 divide-y divide-zinc-800">${rowLi('5-Spot Midrange', 'Yesterday', '18/25')}${rowLi('Speed Layups', 'Sunday', '15/20')}${rowLi('Free throws', 'Friday', '9/10')}</ul>`)}
${card(`${label('Shot chart')}<div class="mt-2 h-24 rounded-xl bg-zinc-950/60"></div>`)}`;
const gymPage = () => `${h1('Gym')}
${card(`${label('This week')}<div class="mt-1 text-3xl font-black tabular-nums text-white">2 <span class="text-sm font-semibold text-zinc-400">workouts</span></div>`)}
${card(`${label('Recent workouts')}<ul class="mt-1 divide-y divide-zinc-800">${rowLi('Upper body', 'Sunday · 42 min', '14 sets')}${rowLi('Legs', 'Friday · 38 min', '12 sets')}</ul>`)}
${card(`${label('Your lifts')}<ul class="mt-1 divide-y divide-zinc-800">${rowLi('Squat', 'Best set', '60 kg x 8')}${rowLi('Bench press', 'Best set', '45 kg x 8')}</ul>`)}`;

/* ---------- the three directions ---------- */
const stripA = `<div class="absolute inset-x-0 bottom-0 z-30 border-t border-zinc-800/90 bg-zinc-950">
  <div class="relative flex h-11 items-center gap-2 border-b border-zinc-800 bg-zinc-900 px-4"><span class="absolute inset-x-0 top-0 h-0.5 bg-zinc-700"><span class="block h-full w-1/2 bg-orange-600"></span></span>
    ${dot()}<span class="min-w-0 flex-1 truncate text-sm font-semibold text-white">Shooting and finishing <span class="font-normal text-zinc-300">· Drill 2 of 3</span></span><span class="text-base font-black tabular-nums text-white">12:41</span>${ic('chevron-right', 'h-4 w-4 text-zinc-400')}</div>${tabsGrid('Home')}</div>`;

const pillC = `<span class="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-500/70 bg-zinc-900 pl-3 pr-2.5 text-sm shadow-lg shadow-black/30">${dot()}<span class="text-base font-black tabular-nums text-white">12:41</span><span class="text-zinc-300">· Drill 2 of 3</span>${ic('chevron-up', 'h-4 w-4 text-zinc-400')}</span>`;
const dockC = `<div class="relative overflow-hidden rounded-2xl border border-zinc-500/70 bg-zinc-900 p-3 shadow-lg shadow-black/30">
  <div class="flex items-center gap-3">
    <div class="relative h-12 w-12 flex-shrink-0"><svg class="h-12 w-12 -rotate-90" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="none" stroke-width="5" class="text-zinc-700" stroke="currentColor"/><circle cx="24" cy="24" r="20" fill="none" stroke-width="5" stroke-linecap="round" stroke="#ea580c" stroke-dasharray="125.7" stroke-dashoffset="60"/></svg><span class="absolute inset-0 flex items-center justify-center text-sm font-black tabular-nums text-white">2/3</span></div>
    <div class="min-w-0 flex-1"><div class="flex items-center gap-2 text-sm font-semibold text-white">${dot()}Shooting and finishing</div><div class="text-sm text-zinc-300">Now: 5-Spot Midrange</div></div>
    <span class="text-xl font-black tabular-nums text-white">12:41</span></div>
  <div class="mt-2.5 grid grid-cols-4 gap-2 text-center">${[['12/25', 'shots'], ['9', 'in'], ['+20', 'XP'], ['flame', 'streak']].map(([n, l]) => `<div class="rounded-xl bg-zinc-950/60 py-1.5">${n === 'flame' ? `<div class="flex justify-center text-zinc-500">${ic('flame', 'h-5 w-5')}</div>` : `<div class="text-base font-black tabular-nums text-white">${n}</div>`}<div class="text-xs text-zinc-400">${l}</div></div>`).join('')}</div>
  <div class="mt-2.5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-orange-600 text-sm font-semibold text-white">Back to session</div></div>`;

const crop = (inner, opts = {}) => phone({ h: opts.h ?? 430, crop: true, content: opts.content ?? tail(), ...opts, ...(inner || {}) });
const tail = () => `<div class="pt-4">${card(`${label('Recent')}<ul class="mt-1 divide-y divide-zinc-800">${rowLi('Shooting', 'Yesterday · 22 min', '18/25')}${rowLi('Handles', 'Sunday · 15 min', '3 drills')}</ul>`, 'pr-20')}</div>`;

write('directions', doc({
  title: 'D13 live session bar: directions',
  body: board([
    col('A. Quiet strip: one line, 44 px, nothing to read twice', phone({ h: 430, crop: true, content: tail(), strip: stripA }), 390),
    col('B. HUD bar (recommended): two lines, drill rail, one number', phone({ h: 430, crop: true, content: tail(), barHtml: bar(S.now) }), 390, 'after'),
    col('C. Pill that opens into a full HUD: two taps to get back', `<div class="space-y-4">${phone({ h: 205, crop: true, content: '', offset: 52, strip: `<div class="absolute inset-x-0 bottom-0 z-30 border-t border-zinc-800/90 bg-zinc-950"><div class="flex px-3 pt-2 pb-1">${pillC}</div>${tabsGrid('Home')}</div>` })}${phone({ h: 395, crop: true, content: '', offset: 176, barHtml: dockC })}</div>`, 390),
  ], 1266),
}));

/* ---------- recommended bar over real pages ---------- */
write('pages', doc({
  title: 'D13 live session bar: over Today, Drills, Profile',
  body: board([
    col('Today: the card says Continue session; the bar is still there', phone({ content: todayPage(), barHtml: bar(S.now), active: 'Home' }), 390, 'after'),
    col('Drills: list runs under the bar, the Log button sits above it', phone({ content: drillsPage(), barHtml: bar(S.now), active: 'Train' }), 390, 'after'),
    col('Profile, scrolled to the end: padding clears the bar and tabs', phone({ content: profilePage(), barHtml: bar(S.now), active: 'Home', scrolled: true }), 390, 'after'),
  ], 1266),
}));

/* ---------- gym ---------- */
write('gym', doc({
  title: 'D13 live session bar: gym workout',
  body: board([
    col('Gym workout live, over Hoops: next set', phone({ content: hoopsPage(), barHtml: bar(S.gymNext), active: 'Hoops' }), 390, 'after'),
    col('Resting: the countdown ring takes line 2, in orange', phone({ content: gymPage(), barHtml: bar(S.gymRest), active: 'Gym' }), 390, 'after'),
  ], 852),
}));

/* ---------- states ---------- */
const stateCrop = (barHtml, h = 330, extra = {}) => phone({ h, crop: true, content: tail(), barHtml, ...extra });
write('states', doc({
  title: 'D13 live session bar: states',
  body: board([
    col('1. Basketball, mid-drill: "Now", shots so far (no percentage)', stateCrop(bar(S.now)), 390, 'after'),
    col('2. Drill done, next one waiting', stateCrop(bar(S.next)), 390, 'after'),
    col('3. Timed drill running: the ring counts down', stateCrop(bar(S.timed)), 390, 'after'),
    col('4. Training together: "3 in" chip, same bar', stateCrop(bar(S.together)), 390, 'after'),
    col('5. Someone joins: line 2 says so for 5 seconds, then goes back', stateCrop(bar(S.joined)), 390, 'after'),
    col('6. Rest or timer ended while away: orange edge fades once (shown at its peak)', stateCrop(bar(S.gymOver)), 390, 'after'),
    col('7. Still training? After 3 h without a tap in the session', phone({ h: 420, crop: true, content: tail(), offset: 176, barHtml: idleBar({ title: 'Shooting and finishing', timer: '3:12:40', segs: S.now.segs }) }), 390, 'after'),
    col('8. Long drill name and a timer past one hour (worst case, 390 px)', stateCrop(bar(S.long)), 390),
  ], 852),
}));

/* ---------- light ---------- */
write('light', doc({
  title: 'D13 live session bar: light theme', theme: 'light',
  body: board([
    col('Light: Today', phone({ content: todayPage(), barHtml: bar(S.now), active: 'Home' }), 390, 'after'),
    col('Light: rest, rest over, still training?', `<div class="space-y-4">${phone({ h: 300, crop: true, content: tail(), barHtml: bar(S.gymRest) })}${phone({ h: 300, crop: true, content: tail(), barHtml: bar(S.gymOver) })}${phone({ h: 400, crop: true, content: tail(), offset: 176, barHtml: idleBar({ title: 'Shooting and finishing', timer: '3:12:40', segs: S.now.segs }) })}</div>`, 390, 'after'),
  ], 852),
}));

/* ---------- 360 ---------- */
write('360', doc({
  title: 'D13 live session bar: 360 px',
  body: board([
    col('360 px: long drill name, timer past one hour', phone({ w: 360, h: 420, crop: true, content: tail(), barHtml: bar(S.long) }), 360),
    col('360 px: together chip and a long title', phone({ w: 360, h: 420, crop: true, content: tail(), barHtml: bar({ ...S.together, title: 'Shooting and finishing today', timer: '1:02:41' }) }), 360),
    col('360 px: rest ring, long exercise name', phone({ w: 360, h: 420, crop: true, content: tail(), barHtml: bar({ ...S.gymRest, line2: restLine('0:45', 0.5, 'set 3 of 4', 'Romanian deadlift') }) }), 360),
  ], 1176),
}));

console.log('wrote html for directions, pages, gym, states, light, 360');
