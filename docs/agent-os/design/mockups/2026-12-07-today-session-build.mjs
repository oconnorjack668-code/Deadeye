// Builds the D12 mockups (Today: where / who / start, the session runner with animated drill cards, invites, finished).
// Static HTML with the app's own Tailwind v4 classes and src/app/theme.css, so the builder can lift it. Lucide icons (ISC) inlined.
// Draft only. Made-up first names and numbers, no photo, no real player. Run: node 2026-12-07-today-session-build.mjs
// Then shoot with: QUERY=?still node 2026-12-07-today-session-shot.mjs <file.html> ...
import fs from 'node:fs';
import path from 'node:path';
import { ic as baseIc, LOGO, HERE } from './2026-11-22-polish-lib.mjs';

const X = JSON.parse(fs.readFileSync(path.join(HERE, '2026-12-07-today-session-icons.json'), 'utf8'));
const SU = JSON.parse(fs.readFileSync(path.join(HERE, '2026-11-23-setup-icons.json'), 'utf8'));
function ic(name, cls = 'h-5 w-5', sw = 2, fill = false) {
  const raw = X[name] || SU[name];
  if (raw) return `<svg class="${cls}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${raw}</svg>`;
  return baseIc(name, cls, sw, fill);
}
const P = '2026-12-07-today-session-';
const write = (name, html) => fs.writeFileSync(path.join(HERE, `${P}${name}.html`), html);

function page({ title, theme = 'dark', body, note = '' }) {
  const bg = theme === 'light' ? '#d4d4d8' : '#2a2a2e';
  return `<!doctype html>
<html lang="en-IE" data-theme="${theme}"><head><meta charset="utf-8"><title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Designer mockup D12, 2026-12-07. Draft only. Made-up first names and numbers, no real player, no photo. ${note}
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
  @keyframes deadeye-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .deadeye-fill{transform-origin:left;animation:deadeye-fill 450ms cubic-bezier(0.2,0,0,1) both}
  @media (prefers-reduced-motion: reduce){.deadeye-fill{animation:none}}
</style></head>
<body>
${body}
<script src="${P}diagram.js"></script>
</body></html>`;
}

const board = (cols, w) => `<div class="flex flex-wrap gap-6 p-6" style="width:${w}px">${cols.join('')}</div>`;
const col = (caption, inner, tone = 'before') =>
  `<div style="width:390px"><p class="mb-2 text-sm font-semibold ${tone === 'after' ? 'text-orange-300' : 'text-zinc-300'}">${caption}</p>${inner}</div>`;
const frame = (inner, { h = null } = {}) =>
  `<div class="relative overflow-hidden rounded-[24px] border border-zinc-700 bg-zinc-950" style="width:390px;${h ? `height:${h}px;` : ''}" data-measure>${inner}</div>`;

const nav = () => `<header class="w-full border-b border-zinc-800/80 bg-zinc-950"><div class="flex h-16 items-center justify-between px-4">
  <div class="flex items-center gap-2.5"><img src="${LOGO}" class="rounded-full shadow-lg shadow-black/40" style="width:36px;height:36px" alt="Deadeye logo"><div class="flex flex-col"><span class="text-base font-black uppercase leading-none tracking-tight text-white">Deadeye</span><span class="mt-0.5 text-xs font-semibold uppercase leading-none tracking-wider text-red-400">Aim is earned</span></div></div>
  <div class="flex items-center gap-2"><span class="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/60 text-zinc-400">${ic('search', 'h-4 w-4')}</span>
  <span class="flex h-11 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3"><span class="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-xs font-bold text-zinc-100">S</span></span></div></div></header>`;
const TABS = [['Home', 'layout-dashboard'], ['Hoops', 'target'], ['Gym', 'dumbbell'], ['Train', 'calendar-check'], ['IQ', 'book-open']];
const tabs = (active = 'Home') => `<div class="absolute inset-x-0 bottom-0 border-t border-zinc-800/90 bg-zinc-950"><div class="grid grid-cols-5 px-1 pb-2 pt-1.5">${TABS.map(([l, i]) => `<div class="flex flex-col items-center justify-center rounded-xl py-1.5 ${l === active ? 'font-semibold text-red-500' : 'text-zinc-400'}">${ic(i, 'h-6 w-6')}<span class="mt-0.5 text-xs tracking-tight">${l}</span></div>`).join('')}</div></div>`;
const avatar = (n, cls = 'h-9 w-9 text-sm') => `<span class="flex ${cls} flex-shrink-0 items-center justify-center rounded-full bg-zinc-700 font-bold text-zinc-100">${n[0]}</span>`;

/* ------------------------------------------------------------------ Today */
const Q = (id, t) => `<div id="${id}" class="text-base font-bold text-white">${t}</div>`;
const tile = (icon, label, on) => `<div role="radio" aria-checked="${on}" class="relative flex min-h-[76px] flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-2 text-center ${on ? 'border-orange-600 bg-orange-600/10 text-white ring-1 ring-orange-600' : 'border-zinc-500/70 bg-zinc-900/60 text-zinc-200'}">${ic(icon, `h-5 w-5 ${on ? 'text-orange-400' : 'text-zinc-400'}`)}<span class="text-sm font-semibold leading-tight">${label}</span>${on ? `<span class="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-white">${ic('check', 'h-3 w-3', 3)}</span>` : ''}</div>`;
const WHERE = [['target', 'At a hoop', 'hoop'], ['house', 'No hoop', 'none'], ['dumbbell', 'Weights room', 'gym']];
const WHO = [['user', 'Just me', 'solo'], ['users', 'With a friend', 'friend'], ['shield', 'With my team', 'team']];
const group = (id, q, opts, val) => `<div class="mt-4">${Q(id, q)}<div role="radiogroup" aria-labelledby="${id}" class="mt-2 flex gap-2">${opts.map(([i, l, v]) => tile(i, l, v === val)).join('')}</div></div>`;

const pill = (kind) => ({
  invited: `<span class="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200">${ic('clock', 'h-3 w-3', 2.5)} Invited</span>`,
  joined: `<span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">${ic('check', 'h-3 w-3', 3)} In</span>`,
  not: `<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-zinc-400">${ic('minus', 'h-3 w-3', 3)} Not joined</span>`,
})[kind];

const row = (n, name, mins, extra = '') => `<li class="flex min-h-11 items-center gap-3 py-2"><span class="w-5 text-sm font-black tabular-nums text-zinc-400">${n}</span><span class="min-w-0 flex-1 text-sm font-semibold text-white">${name}${extra}</span><span class="text-sm tabular-nums text-zinc-400">${mins}</span></li>`;
const warm = `<li class="flex min-h-11 items-center gap-3 py-2"><span class="flex w-5 justify-center text-orange-400">${ic('flame', 'h-4 w-4')}</span><span class="min-w-0 flex-1 text-sm font-semibold text-white">Warm-up</span><span class="text-sm tabular-nums text-zinc-400">5 min</span></li>`;
const tag = (t) => ` <span class="ml-1 inline-block whitespace-nowrap rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-200">${t}</span>`;
const quiet = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-300 underline underline-offset-2';

const SESSIONS = {
  hoop: { title: 'Shooting and finishing', meta: '3 drills · about 19 min', note: '', rows: [warm, row(1, '5-Spot Midrange', '5 min'), row(2, 'Speed Layups', '5 min'), row(3, 'Weak-Hand Layup Series', '4 min')] },
  hoopFriend: { title: 'Shooting and finishing', meta: '3 drills · about 19 min', note: '', rows: [warm, row(1, '5-Spot Midrange', '5 min'), row(2, 'Partner Minute Shooting', '5 min', tag('Pair')), row(3, 'Speed Layups', '4 min')] },
  none: { title: 'Handles and footwork', meta: '3 drills · about 19 min', note: 'No hoop, so shooting is left out today.', rows: [warm, row(1, 'Cone Weave Dribble', '5 min'), row(2, 'Spider Dribble', '5 min'), row(3, 'Zig-Zag Change of Direction', '4 min')] },
  team: { title: 'Shooting and finishing', meta: '3 drills · about 19 min', note: '', rows: [warm, row(1, '5-Spot Midrange', '5 min'), row(2, 'Knockout', '5 min', tag('Team')), row(3, 'Speed Layups', '4 min')] },
};

function inviteBlock(state, who) {
  const noun = who === 'team' ? 'your team' : 'a friend';
  if (state === 'row') return `<div class="mt-3 flex min-h-12 items-center justify-between rounded-xl border border-zinc-500/70 bg-zinc-900/60 px-3.5 text-sm"><span class="flex items-center gap-2.5 font-semibold text-white">${ic('user-plus', 'h-5 w-5 text-orange-400')} Invite ${noun}</span><span class="flex items-center gap-1 text-zinc-300">Optional ${ic('chevron-right', 'h-4 w-4')}</span></div>`;
  if (state === 'sent') {
    const r = (n, p, cancel) => `<li class="flex min-h-12 items-center gap-3 py-2">${avatar(n, 'h-8 w-8 text-sm')}<span class="min-w-0 flex-1 text-sm font-semibold text-white">${n}</span>${pill(p)}${cancel ? `<span class="inline-flex min-h-11 items-center px-1 text-sm font-semibold text-zinc-300 underline underline-offset-2">Cancel</span>` : ''}</li>`;
    return `<div class="mt-3"><div class="flex items-center justify-between"><span class="text-base font-bold text-white">Invites</span><span class="text-sm text-zinc-400">They close at midnight</span></div>
      <ul class="mt-1 divide-y divide-zinc-800">${r('Cian', 'joined', false)}${r('Aoife', 'invited', true)}${r('Dara', 'not', false)}</ul>
      <span class="${quiet}">${ic('user-plus', 'h-4 w-4 text-zinc-400')} Invite someone else</span></div>`;
  }
  return '';
}

function todayCard({ where = 'hoop', who = 'solo', invite = null, cta = 'Start session' }) {
  const key = where === 'none' ? 'none' : who === 'friend' ? 'hoopFriend' : who === 'team' ? 'team' : 'hoop';
  const s = SESSIONS[key];
  return `<div class="mb-4 rounded-2xl border border-orange-600/40 bg-gradient-to-br from-orange-600/15 to-transparent p-5">
    <div class="text-xs font-bold uppercase tracking-wider text-orange-300">Today</div>
    ${group('where-q', 'Where are you training?', WHERE, where)}
    ${group('who-q', 'Who is training with you?', WHO, who)}
    ${invite ? inviteBlock(invite, who) : ''}
    <div class="mt-5 border-t border-orange-600/25 pt-4">
      <div class="text-xl font-black text-white">${s.title}</div>
      <div class="mt-1 flex items-center justify-between gap-3"><span class="flex items-center gap-1.5 text-sm text-zinc-300">${ic('clock', 'h-4 w-4 text-zinc-400')} ${s.meta}</span>
        <span class="flex h-11 flex-shrink-0 items-center gap-1.5 rounded-xl border border-zinc-500/70 px-3 text-sm font-semibold text-zinc-200">${ic('shuffle', 'h-4 w-4')} Swap drills</span></div>
      ${s.note ? `<p class="mt-2 text-sm text-zinc-300">${s.note}</p>` : ''}
      <ol class="mt-2 divide-y divide-zinc-800/80">${s.rows.join('')}</ol>
      <div class="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 text-base font-semibold text-white shadow-md shadow-orange-950/20">${ic('play', 'h-5 w-5', 2, true)} ${cta}</div>
      <div class="mt-2 flex flex-col items-start"><span class="${quiet}">${ic('sliders-horizontal', 'h-4 w-4 text-zinc-400')} Change focus or time</span><span class="${quiet}">${ic('plus', 'h-4 w-4 text-zinc-400')} Log shots by hand</span></div>
    </div></div>`;
}
const greeting = `<h1 class="mb-4 text-xl font-black tracking-tight text-white">Sam<span class="ml-2 align-middle text-sm font-semibold text-zinc-500">Start a streak today</span></h1>`;
const today = (inner) => frame(`${nav()}<div style="padding:20px 16px 112px">${greeting}${inner}</div>${tabs()}`);

/* ------------------------------------------------------------------ sheets (invites) */
const dim = (inner, h = 800) => `<div class="relative" style="height:${h}px"><div class="absolute inset-0 opacity-40">${nav()}<div class="px-4 pt-5">${greeting}<div class="h-64 rounded-2xl border border-orange-600/40 bg-orange-600/10"></div><div class="mt-4 h-24 rounded-2xl border border-zinc-800 bg-zinc-900/70"></div></div></div><div class="absolute inset-0 bg-black/60"></div>${inner}</div>`;
const sheet = (inner) => `<div class="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-zinc-700 bg-zinc-900 px-4 pb-6 pt-3"><div class="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-600"></div>${inner}</div>`;
const check = (on) => `<span class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md border-2 ${on ? 'border-orange-600 bg-orange-600 text-white' : 'border-zinc-500'}">${on ? ic('check', 'h-4 w-4', 3) : ''}</span>`;
const pick = (n, on) => `<li class="flex min-h-14 items-center gap-3 py-2">${check(on)}${avatar(n)}<span class="min-w-0 flex-1 text-sm font-semibold text-white">${n}</span></li>`;
const twoBtn = (a, b) => `<div class="mt-4 grid grid-cols-2 gap-2"><div class="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-500/70 bg-zinc-800 text-sm font-semibold text-zinc-100">${a}</div>${b}</div>`;
const send = (n) => `<div class="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-orange-600 text-sm font-semibold text-white shadow-md shadow-orange-950/20">${ic('user-plus', 'h-4 w-4')} Send invite${n ? ` (${n})` : ''}</div>`;

const sheetFriends = frame(dim(sheet(`<h2 class="text-xl font-black text-white">Invite a friend</h2>
  <p class="mt-1 text-sm text-zinc-300">They get a card in Deadeye and can join or say not now. Up to 3 friends.</p>
  <ul class="mt-2 divide-y divide-zinc-800">${pick('Cian', true)}${pick('Aoife', true)}${pick('Dara', false)}${pick('Niamh', false)}</ul>
  <p class="mt-2 text-sm text-zinc-400">Only friends who can join today are shown.</p>
  ${twoBtn('Not now', send(2))}`)));
const sheetTeam = frame(dim(sheet(`<h2 class="text-xl font-black text-white">Invite your team</h2>
  <p class="mt-1 text-sm text-zinc-300">Rockets U16, players only. They get a card in Deadeye and can join or say not now.</p>
  <div class="mt-2 flex min-h-11 items-center justify-between border-b border-zinc-800"><span class="text-sm font-semibold text-white">Select everyone (5)</span>${check(true)}</div>
  <ul class="divide-y divide-zinc-800">${pick('Cian', true)}${pick('Aoife', true)}${pick('Dara', true)}${pick('Niamh', true)}${pick('Eoin', true)}</ul>
  ${twoBtn('Not now', send(5))}`)));
const sheetEmpty = frame(dim(sheet(`<h2 class="text-xl font-black text-white">No friends to invite yet</h2>
  <p class="mt-1 text-sm text-zinc-300">Add friends in Friends, then you can invite them to a session. Only friends and teammates can be invited.</p>
  ${twoBtn('Not now', `<div class="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-500/70 bg-zinc-800 text-sm font-semibold text-zinc-100">${ic('users', 'h-4 w-4')} Go to Friends</div>`)}`)));

const inviteeCard = `<div class="mb-4 rounded-2xl border border-zinc-600 bg-zinc-900/80 p-4">
  <div class="flex items-center gap-3">${avatar('Cian', 'h-10 w-10 text-base')}<div class="min-w-0"><div class="text-xs font-semibold uppercase tracking-wider text-zinc-400">Session invite</div><div class="text-lg font-black leading-tight text-white">Cian invited you to train today</div></div></div>
  <div class="mt-3 flex flex-col gap-1 text-sm text-zinc-300"><span class="flex items-center gap-2">${ic('target', 'h-4 w-4 text-zinc-400')} At a hoop</span><span class="flex items-center gap-2">${ic('clock', 'h-4 w-4 text-zinc-400')} Shooting and finishing · 3 drills · about 19 min</span></div>
  <div class="mt-4 grid grid-cols-2 gap-2"><div class="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-orange-600 text-sm font-semibold text-white shadow-md shadow-orange-950/20">${ic('check', 'h-4 w-4', 3)} Join session</div><div class="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-500/70 bg-zinc-800 text-sm font-semibold text-zinc-100">Not now</div></div>
  <p class="mt-3 text-sm text-zinc-400">Only friends and teammates can invite you. <span class="text-zinc-300 underline underline-offset-2">Turn invites off in Settings</span>.</p></div>`;

/* ------------------------------------------------------------------ the session runner (drill cards) */
const seg = (n, at) => `<div class="flex gap-1.5 px-4 pt-3">${Array.from({ length: n }, (_, i) => `<div class="h-1.5 flex-1 rounded-full ${i < at ? 'bg-zinc-300' : i === at ? 'bg-orange-500' : 'bg-zinc-800'}"></div>`).join('')}</div>`;
const runHead = (label, sub, together = '') => `<header class="flex h-16 items-center gap-3 border-b border-zinc-800/80 px-4"><span class="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-500/70 text-zinc-300" aria-label="Leave session">${ic('x', 'h-5 w-5')}</span>
  <div class="min-w-0 flex-1"><div class="text-sm font-semibold text-white">${label}</div><div class="truncate text-sm text-zinc-400">${sub}</div></div>${together}</header>`;
const togetherChip = `<span class="flex h-11 items-center gap-1.5 rounded-xl border border-zinc-500/70 px-3 text-sm font-semibold text-zinc-100">${ic('users', 'h-4 w-4 text-zinc-300')} Cian +1</span>`;

const btnPlay = (playing) => `<button data-play type="button" class="inline-flex h-11 flex-shrink-0 items-center gap-2 rounded-xl border border-zinc-500/70 bg-zinc-900 px-3.5 text-sm font-semibold text-zinc-100"><span data-ic-pause style="display:${playing ? '' : 'none'}">${ic('pause', 'h-4 w-4', 2, true)}</span><span data-ic-play style="display:${playing ? 'none' : ''}">${ic('play', 'h-4 w-4', 2, true)}</span><span data-label>${playing ? 'Pause' : 'Play'}</span></button>`;
const legend = `<div class="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 pb-2 text-xs text-zinc-300"><span class="flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded-full bg-white ring-2 ring-orange-600"></span>You</span><span class="flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded-full bg-amber-400 ring-1 ring-zinc-950"></span>Ball</span><span class="flex items-center gap-1.5"><span class="inline-block h-0 w-5 border-t-2 border-dashed border-zinc-400"></span>Your route</span></div>`;
const stepControls = `<div class="flex gap-2"><span class="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-500/70 bg-zinc-900 text-zinc-100" aria-label="Previous spot">${ic('chevron-left', 'h-5 w-5')}</span><span class="inline-flex h-11 items-center gap-1.5 rounded-xl border border-zinc-500/70 bg-zinc-900 px-3.5 text-sm font-semibold text-zinc-100">Next spot ${ic('chevron-right', 'h-4 w-4')}</span></div>`;
const diagramCard = ({ route, t, live = false, controls = 'play', label, cap = '' }) => `<div class="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-2">
  <svg class="drill block h-auto w-full rounded-xl bg-zinc-900" data-route="${route}" data-t="${t}" ${live ? 'data-live' : ''} data-label="${label}"></svg>
  <div class="flex items-center gap-2 px-2 pb-1 pt-2"><p data-cap class="min-w-0 flex-1 text-sm font-semibold text-white" aria-live="off">${cap}</p>${controls === 'play' ? btnPlay(live) : stepControls}</div>${legend}</div>`;
const cues = (items) => `<section><h2 class="flex items-center gap-1.5 text-base font-bold text-white">${ic('circle-check', 'h-4 w-4 text-emerald-400')} Coaching cues</h2><ul class="mt-1.5 space-y-1.5 text-sm text-zinc-300">${items.map((c) => `<li>${c}</li>`).join('')}</ul></section>`;
const stepBtn = (icon, a) => `<div class="flex h-12 flex-1 items-center justify-center rounded-xl border border-zinc-500/70 bg-zinc-800 text-zinc-100" aria-label="${a}">${ic(icon, 'h-5 w-5', 2.5)}</div>`;
const countBox = (label, n, a1, a2) => `<div class="rounded-2xl border border-zinc-500/70 bg-zinc-900/70 p-3 text-center"><div class="text-xs font-semibold uppercase tracking-wider text-zinc-400">${label}</div><div class="mt-1 text-5xl font-black tabular-nums text-white">${n}</div><div class="mt-2 flex gap-2">${stepBtn('minus', a1)}${stepBtn('plus', a2)}</div></div>`;
const makes = (m, a) => `<section><div class="grid grid-cols-2 gap-3">${countBox('Makes', m, 'One fewer make', 'One more make')}${countBox('Shots taken', a, 'One fewer shot', 'One more shot')}</div>
  <p class="mt-2 flex items-center justify-between gap-2 text-sm text-zinc-400"><span>Planned: 25 shots (5 spots, 5 each)</span><span class="inline-flex min-h-11 items-center font-semibold text-zinc-200 underline underline-offset-2">Set shots to 25</span></p></section>`;
const doneBlock = (done) => `<section><div class="flex items-center justify-between rounded-2xl border border-zinc-500/70 bg-zinc-900/70 p-3"><div><div class="text-xs font-semibold uppercase tracking-wider text-zinc-400">Time left</div><div class="text-5xl font-black tabular-nums text-white">0:30</div><div class="text-sm text-zinc-400">Round 1 of 3, 30 seconds each</div></div><span class="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-500/70 bg-zinc-800 px-4 text-sm font-semibold text-zinc-100">${ic('play', 'h-4 w-4', 2, true)} Start timer</span></div>
  <div class="mt-3 flex min-h-12 items-center gap-3 rounded-xl border ${done ? 'border-emerald-600 bg-emerald-500/10' : 'border-zinc-500/70 bg-zinc-900/60'} px-3.5 text-sm font-semibold text-white"><span class="flex h-6 w-6 items-center justify-center rounded-md border-2 ${done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-zinc-500'}">${done ? ic('check', 'h-4 w-4', 3) : ''}</span> I did this drill</div></section>`;
const askCoach = `<section class="border-t border-zinc-800 pt-2"><div class="flex min-h-12 items-center justify-between gap-2"><span class="flex items-center gap-2.5 text-sm font-semibold text-white">${ic('message-circle', 'h-5 w-5 text-violet-400')} Ask the coach about this drill</span>${ic('chevron-right', 'h-4 w-4 text-zinc-400')}</div><p class="text-sm text-zinc-400">Opens Ask Coach with the question ready. You tap send. Free players get 3 questions a day.</p></section>`;
const bar = (label) => `<div class="sticky bottom-0 z-10 flex gap-2 border-t border-zinc-800/90 bg-zinc-950 px-4 pb-5 pt-3"><div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-zinc-500/70 text-zinc-200" aria-label="Previous drill">${ic('chevron-left', 'h-5 w-5')}</div><div class="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 text-base font-semibold text-white shadow-md shadow-orange-950/20">${label} ${ic('chevron-right', 'h-5 w-5')}</div></div>`;
const titleBlock = (name, meta) => `<div><h1 class="text-2xl font-black tracking-tight text-white">${name}</h1><p class="mt-1 text-sm text-zinc-400">${meta}</p></div>`;
const runner = (inner, o) => frame(`${runHead(o.label, o.sub, o.together || '')}${seg(4, o.at)}<div class="space-y-4 px-4 pb-6 pt-4">${inner}</div>${o.bar}`);

const shootCard = (x = {}) => runner(`${titleBlock('5-Spot Midrange', 'Shooting · Beginner · 5 spots, 5 shots each')}
  ${diagramCard({ route: 'five', t: x.t ?? 3420, live: x.live, controls: x.controls || 'play', label: '5-Spot Midrange: shoot from five spots in order, left short corner to right short corner', cap: x.cap ?? '' })}
  ${cues(['Get your feet set before the ball arrives.', 'Shoot the same way from every spot.', 'Follow your shot, then move to the next spot.'])}
  ${makes(x.makes ?? 3, x.attempts ?? 5)}${askCoach}`,
  { label: 'Drill 1 of 3', sub: 'Shooting and finishing', at: 1, together: x.together, bar: bar('Next drill') });
const weaveCard = runner(`${titleBlock('Cone Weave Dribble', 'Ball handling · Beginner · 3 rounds of 30 seconds')}
  ${diagramCard({ route: 'weave', t: 2600, live: false, label: 'Cone Weave Dribble: dribble in and out of four cones, then back', cap: '' })}
  ${cues(['Keep your head up, not on the ball.', 'Stay low and use your fingertips.', 'Change hands at every cone.'])}
  ${doneBlock(false)}${askCoach}`,
  { label: 'Drill 1 of 3', sub: 'Handles and footwork', at: 1, bar: bar('Next drill') });

/* ------------------------------------------------------------------ the finished session */
const stat = (n, l) => `<div class="px-2 text-center"><div class="text-2xl font-black tabular-nums text-white">${n}</div><div class="text-xs font-semibold uppercase tracking-wider text-zinc-400">${l}</div></div>`;
const frow = (n, d) => `<li class="flex min-h-11 items-center gap-3 py-2"><span class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">${ic('check', 'h-3 w-3', 3)}</span><span class="min-w-0 flex-1 text-sm font-semibold text-white">${n}</span><span class="text-sm font-black tabular-nums text-white">${d}</span></li>`;
function finished({ withFriends = false } = {}) {
  return frame(`${runHead('Session complete', 'Shooting and finishing')}
  <div class="px-4 pb-6 pt-6 text-center">
    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">${ic('check', 'h-7 w-7', 3)}</div>
    <div class="mt-4 text-[72px] font-black leading-none tracking-tight tabular-nums text-white">72%</div>
    <div class="mt-2 text-base font-semibold text-zinc-300">18 of 25 shots went in</div>
    ${withFriends ? `<div class="mt-3 inline-flex items-center gap-2 rounded-full bg-zinc-800 px-3 py-1.5 text-sm font-semibold text-zinc-200">${ic('users', 'h-4 w-4')} Trained with Cian and Aoife</div>` : ''}
    <div class="mt-5 grid grid-cols-3 divide-x divide-zinc-800 border-y border-zinc-800 py-3">${stat('3', 'Drills')}${stat('19', 'Minutes')}${stat('+20', 'XP')}</div>
  </div>
  <div class="space-y-5 px-4 pb-6">
    <section><h2 class="text-xs font-semibold uppercase tracking-wider text-zinc-400">Your drills</h2><ul class="divide-y divide-zinc-800/80">${frow('5-Spot Midrange', '18/25')}${frow('Speed Layups', 'Done')}${frow('Weak-Hand Layup Series', 'Done')}</ul></section>
    <section class="rounded-2xl border border-zinc-600/50 bg-gradient-to-br from-zinc-500/15 to-transparent p-4"><div class="flex items-center justify-between gap-3"><div><div class="font-black text-white">Level 2 <span class="text-sm font-bold text-zinc-300">Rookie</span></div><div class="text-sm text-zinc-300">40 XP to Level 3</div></div><div class="text-right"><span class="text-xl font-black tabular-nums text-white">92</span><span class="text-sm text-zinc-400"> XP</span></div></div>
      <div class="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800"><div class="deadeye-fill h-full rounded-full bg-gradient-to-r from-zinc-400 to-zinc-300" style="width:41%"></div></div>
      <p class="mt-2 text-sm text-zinc-400">20 XP for the session. Makes add 1 XP for every 10.</p></section>
    <div class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-200 underline underline-offset-2">${ic('share-2', 'h-4 w-4')} Share your result</div>
    <div class="grid grid-cols-2 gap-2"><div class="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-500/70 bg-zinc-800 text-sm font-semibold text-zinc-100">Done for today</div><div class="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-500/70 bg-zinc-800 text-sm font-semibold text-zinc-100">${ic('rotate-ccw', 'h-4 w-4')} Go again</div></div>
  </div>`);
}

/* ------------------------------------------------------------------ the three directions (small) */
const mini = (inner, h = 560) => `<div class="overflow-hidden rounded-[24px] border border-zinc-700 bg-zinc-950" style="width:390px;height:${h}px" data-measure>${inner}</div>`;
const dirA = mini(`${nav()}<div class="px-4 pt-5">${greeting}<div class="rounded-2xl border border-orange-600/40 bg-gradient-to-br from-orange-600/15 to-transparent p-4"><div class="text-xs font-bold uppercase tracking-wider text-orange-300">Today</div>
  <div class="mt-3 text-base font-bold text-white">Where are you training?</div><div class="mt-2 flex gap-2">${WHERE.map(([i, l, v]) => tile(i, l, v === 'hoop')).join('')}</div>
  <div class="mt-3 text-base font-bold text-white">Who is training with you?</div><div class="mt-2 flex gap-2">${WHO.map(([i, l, v]) => tile(i, l, v === 'solo')).join('')}</div>
  <div class="mt-4 text-lg font-black text-white">Shooting and finishing</div><div class="text-sm text-zinc-300">3 drills · about 19 min</div>
  <div class="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 text-base font-semibold text-white">${ic('play', 'h-5 w-5', 2, true)} Start session</div></div>
  <p class="mt-4 text-sm text-zinc-400">Two taps and the first drill is one tap away. Nothing to find.</p></div>`);
const dirB = mini(`${nav()}<div class="px-4 pt-5">${greeting}<div class="rounded-2xl border border-orange-600/40 bg-gradient-to-br from-orange-600/15 to-transparent p-5"><div class="text-xs font-bold uppercase tracking-wider text-orange-300">Today</div><div class="mt-1 text-xl font-black text-white">What are you working on today?</div><div class="text-sm text-zinc-300">Build a session in two taps.</div>
  <div class="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl bg-orange-600 text-sm font-semibold text-white">Plan today's session</div></div>
  <p class="mt-6 text-sm text-zinc-400">Keeps Today light, but the questions sit behind a button, one more tap on the path to a first session.</p></div>`);
const dirC = mini(`${runHead("Today's session", 'Step 1 of 3')}${seg(3, 0)}<div class="px-4 pt-6"><div class="text-2xl font-black text-white">Where are you training?</div><div class="mt-4 space-y-2">${WHERE.map(([i, l, v]) => `<div class="flex min-h-16 items-center gap-3 rounded-xl border px-4 text-base font-semibold ${v === 'hoop' ? 'border-orange-600 bg-orange-600/10 text-white ring-2 ring-orange-600' : 'border-zinc-500/70 bg-zinc-900/60 text-zinc-200'}">${ic(i, 'h-6 w-6 text-zinc-300')} ${l}</div>`).join('')}</div>
  <div class="mt-5 inline-flex h-12 w-full items-center justify-center rounded-xl bg-orange-600 text-base font-semibold text-white">Next</div><p class="mt-6 text-sm text-zinc-400">Clearest on one screen, but three screens before the first drill. Slow for a player who trains most days.</p></div>`);

/* ------------------------------------------------------------------ write */
const togetherSheet = frame(`${runHead('Drill 2 of 3', 'Shooting and finishing', togetherChip)}${seg(4, 2)}<div style="height:640px" class="relative"><div class="px-4 pt-4"><div class="h-40 rounded-2xl border border-zinc-800 bg-zinc-900/70 opacity-40"></div></div><div class="absolute inset-0 bg-black/60"></div>${sheet(`<h2 class="text-xl font-black text-white">Training together</h2>
   <ul class="mt-1 divide-y divide-zinc-800"><li class="flex min-h-14 items-center gap-3 py-2">${avatar('Sam')}<span class="min-w-0 flex-1 text-sm font-semibold text-white">You</span><span class="text-sm font-black tabular-nums text-white">1 of 3</span></li>
   <li class="flex min-h-14 items-center gap-3 py-2">${avatar('Cian')}<span class="min-w-0 flex-1 text-sm font-semibold text-white">Cian</span><span class="text-sm font-black tabular-nums text-white">2 of 3</span></li>
   <li class="flex min-h-14 items-center gap-3 py-2">${avatar('Aoife')}<span class="min-w-0 flex-1 text-sm font-semibold text-white">Aoife</span>${pill('not')}</li></ul>
   <p class="mt-2 text-sm text-zinc-300">Drills done so far. Everyone logs their own shots, and nobody sees anyone else's makes here.</p>
   <div class="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl border border-zinc-500/70 bg-zinc-800 text-sm font-semibold text-zinc-100">Back to my drill</div>`)}</div>`);

write('today', page({ title: 'D12 Today: where, who with, start', body: board([
  col('A. Today, first look: At a hoop, Just me', today(todayCard({ where: 'hoop', who: 'solo' })), 'after'),
  col('B. With a friend picked: partner drills join, invite row appears', today(todayCard({ where: 'hoop', who: 'friend', invite: 'row' }))),
  col('C. No hoop picked: shooting left out, and it says so', today(todayCard({ where: 'none', who: 'solo' }))),
], 1266) }));
write('today-light', page({ title: 'D12 Today, light theme', theme: 'light', body: board([
  col('Light: first look', today(todayCard({ where: 'hoop', who: 'solo' })), 'after'),
  col('Light: with a friend, invites sent', today(todayCard({ where: 'hoop', who: 'friend', invite: 'sent' }))),
], 828) }));
write('invite', page({ title: 'D12 Invites: sheets, sent, received, together', body: board([
  col('1. Invite sheet: friends who can join', sheetFriends, 'after'),
  col("2. Sent: host's Today (In, Invited, Not joined)", today(todayCard({ where: 'hoop', who: 'friend', invite: 'sent' }))),
  col("3. Invitee's Today: Join and Not now are the same size", frame(`${nav()}<div style="padding:20px 16px 112px">${greeting}${inviteeCard}${todayCard({ where: 'hoop', who: 'solo' })}</div>${tabs()}`)),
  col('4. Team: pick players (coaches are not listed)', sheetTeam),
  col('5. Nobody to invite yet', sheetEmpty),
  col('6. Together: who is in and drills done, no makes shown', togetherSheet),
], 1266) }));
write('drill', page({ title: 'D12 In-session drill cards with the animated diagram', body: board([
  col('A. A shooting drill. Live: plays once, then Replay', shootCard({ live: true, t: 3420, cap: 'Spot 3 of 5: top of the key' }), 'after'),
  col('B. A no-hoop handles drill: route, timer, no makes boxes', weaveCard),
  col('C. Reduced motion: the diagram never moves; step through', shootCard({ t: 3200, controls: 'step', cap: 'Spot 3 of 5: top of the key', makes: 5, attempts: 10 })),
], 1266) }));
write('drill-light', page({ title: 'D12 Drill card, light theme', theme: 'light', body: board([
  col('Light: shooting drill', shootCard({ t: 3420, cap: 'Spot 3 of 5: top of the key' }), 'after'),
  col('Light: no-hoop drill', weaveCard),
], 828) }));
write('finished', page({ title: 'D12 Session finished', body: board([
  col('Finished, on my own', finished(), 'after'),
  col('Finished, trained with friends (names on my screen only)', finished({ withFriends: true })),
], 828) }));
write('finished-light', page({ title: 'D12 Session finished, light theme', theme: 'light', body: board([col('Light: finished', finished(), 'after')], 438) }));
write('directions', page({ title: 'D12 Three directions', body: board([
  col('A. Picker on Today (recommended)', dirA, 'after'),
  col('B. Today button, then a session page', dirB),
  col('C. One question per screen', dirC),
], 1266) }));
console.log('built');
