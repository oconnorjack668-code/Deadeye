// Renders the live drill diagram (drill.html, column A) to an MP4, frame by frame, so the motion can be watched
// without a browser: each frame sets the diagram's clock with window.__setT(ms) and takes a screenshot.
// Run: node 2026-12-07-today-session-render.mjs   (needs Chrome and ffmpeg on the path). Draft tooling.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FPS = 30, TOTAL = 7500 + 700; // the route is 7.5 s; hold the last frame a little
const port = 9500 + Math.floor(Math.random() * 300);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-vid-'));
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-frames-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsu;
for (let i = 0; i < 60 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch { /* wait */ } if (!wsu) await sleep(250); }
const ws = new WebSocket(wsu);
await new Promise((r) => (ws.onopen = r));
let id = 0; const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiting.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
try {
  await send('Emulation.setDeviceMetricsOverride', { width: 1266, height: 1200, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url: pathToFileURL(path.join(HERE, '2026-12-07-today-session-drill.html')).href });
  await sleep(3000);
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>true)', awaitPromise: true });
  const r = (await send('Runtime.evaluate', { expression: `(()=>{const b=document.querySelector('svg.drill[data-live]').parentElement.getBoundingClientRect();return {x:b.x+scrollX,y:b.y+scrollY,w:b.width,h:b.height}})()`, returnByValue: true })).result.result.value;
  const n = Math.round((TOTAL / 1000) * FPS);
  for (let f = 0; f < n; f++) {
    await send('Runtime.evaluate', { expression: `window.__setT(${Math.round((f * 1000) / FPS)})` });
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: r.x, y: r.y, width: Math.floor(r.w / 2) * 2, height: Math.floor(r.h / 2) * 2, scale: 1 } });
    fs.writeFileSync(path.join(frames, `f${String(f).padStart(4, '0')}.png`), Buffer.from(shot.result.data, 'base64'));
  }
  const out = path.join(HERE, '2026-12-07-today-session-diagram.mp4');
  const res = spawnSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out], { stdio: 'inherit' });
  console.log('ffmpeg exit', res.status, out);
} finally {
  ws.close(); chrome.kill();
  for (const d of [profile, frames]) try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* ignore */ }
}
