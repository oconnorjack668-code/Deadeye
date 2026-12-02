import { describe, it, expect } from 'vitest';
import { withMp4Duration, fixRecordedDuration } from '@/lib/video/mp4Duration';

// A minimal fragmented MP4, laid out as Chrome's MediaRecorder writes it:
// moov with the length at 0, then moof+mdat fragments whose frame lengths are
// listed in their trun boxes, with data found from the moof (default-base-is-moof)

function box(type: string, ...parts: Uint8Array[]): Uint8Array {
  const size = 8 + parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(size);
  new DataView(out.buffer).setUint32(0, size);
  out.set([...type].map((c) => c.charCodeAt(0)), 4);
  let at = 8;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

function words(...values: number[]): Uint8Array {
  const out = new Uint8Array(values.length * 4);
  const v = new DataView(out.buffer);
  values.forEach((n, i) => v.setUint32(i * 4, n));
  return out;
}

const MOVIE_SCALE = 1000;
const MEDIA_SCALE = 30000;
const FRAME = 1000; // 1/30 s at 30000

function file(fragments: number[], runFlags = 0x301, defaultDuration = 0): Uint8Array {
  // mvhd v0: version+flags, created, modified, timescale, duration, then the rest
  const mvhd = box('mvhd', words(0, 0, 0, MOVIE_SCALE, 0), new Uint8Array(80));
  // tkhd v0: version+flags, created, modified, track id, reserved, duration, then the rest
  const tkhd = box('tkhd', words(0, 0, 0, 1, 0, 0), new Uint8Array(60));
  const mdhd = box('mdhd', words(0, 0, 0, MEDIA_SCALE, 0), new Uint8Array(4));
  const trak = box('trak', tkhd, box('mdia', mdhd));
  // trex: version+flags, track id, description index, default duration, size, flags
  const mvex = box('mvex', box('trex', words(0, 1, 1, defaultDuration, 0, 0)));
  const parts = [box('ftyp', words(0x69736f6d, 0)), box('moov', mvhd, trak, mvex)];
  for (const frames of fragments) {
    const perFrame: number[] = [];
    if (runFlags & 0x100) for (let i = 0; i < frames; i++) perFrame.push(FRAME, 10); // duration, size
    const trun = box('trun', words(runFlags, frames, 0), words(...perFrame));
    const tfhd = box('tfhd', words(0x020000, 1));
    parts.push(box('moof', box('mfhd', words(0, 1)), box('traf', tfhd, trun)), box('mdat', new Uint8Array(frames * 10)));
  }
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

const buffer = (u: Uint8Array) => u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer;

function find(bytes: Uint8Array, type: string): number {
  const code = [...type].map((c) => c.charCodeAt(0));
  for (let i = 0; i + 4 <= bytes.length; i++) if (code.every((c, j) => bytes[i + j] === c)) return i - 4;
  return -1;
}

describe('withMp4Duration', () => {
  it('writes the whole length, not the first fragment, into the header', () => {
    // Three fragments of 101 frames at 30 fps: 10.1 s; the first is 3.37 s
    const out = new Uint8Array(withMp4Duration(buffer(file([101, 101, 101]))));
    const v = new DataView(out.buffer);
    const mvhd = find(out, 'mvhd');
    expect(v.getUint32(mvhd + 8 + 4 + 12)).toBe(10100);
    const tkhd = find(out, 'tkhd');
    expect(v.getUint32(tkhd + 8 + 4 + 16)).toBe(10100);
    const mdhd = find(out, 'mdhd');
    expect(v.getUint32(mdhd + 8 + 4 + 12)).toBe(303 * FRAME);
    const mehd = find(out, 'mehd');
    expect(mehd).toBeGreaterThan(0);
    expect(Number(v.getBigUint64(mehd + 12))).toBe(10100);
  });

  it('grows moov and mvex by the added box and leaves the fragments as they were', () => {
    const before = file([30, 30]);
    const out = new Uint8Array(withMp4Duration(buffer(before)));
    expect(out.length).toBe(before.length + 20);
    const v = new DataView(out.buffer);
    const b = new DataView(before.buffer);
    expect(v.getUint32(find(out, 'moov'))).toBe(b.getUint32(find(before, 'moov')) + 20);
    expect(v.getUint32(find(out, 'mvex'))).toBe(b.getUint32(find(before, 'mvex')) + 20);
    const moofAt = find(before, 'moof');
    expect(out.slice(find(out, 'moof'))).toEqual(before.slice(moofAt));
  });

  it('uses the default frame length when a fragment does not list each one', () => {
    // trun with no per-frame durations, and the track's default (trex) instead
    const bytes = file([60], 0x1, FRAME);
    const plain = new Uint8Array(withMp4Duration(buffer(bytes)));
    expect(new DataView(plain.buffer).getUint32(find(plain, 'mvhd') + 8 + 4 + 12)).toBe(2000);
  });

  it('leaves a file that is not fragmented untouched', () => {
    const plain = box('ftyp', words(0, 0));
    const input = buffer(plain);
    expect(withMp4Duration(input)).toBe(input);
  });

  it('leaves a file whose fragments point at absolute positions untouched', () => {
    const bytes = file([30]);
    const tfhd = find(bytes, 'tfhd');
    new DataView(bytes.buffer).setUint32(tfhd + 8, 0x000001); // base data offset present
    const input = buffer(bytes);
    expect(withMp4Duration(input)).toBe(input);
  });
});

describe('fixRecordedDuration', () => {
  it('fixes an MP4 recording and passes a WebM one through', async () => {
    const mp4 = new Blob([file([90]) as BlobPart], { type: 'video/mp4' });
    const fixed = await fixRecordedDuration(mp4);
    expect(fixed.size).toBe(mp4.size + 20);
    expect(fixed.type).toBe('video/mp4');
    const webm = new Blob([new Uint8Array([1, 2, 3])], { type: 'video/webm' });
    expect(await fixRecordedDuration(webm)).toBe(webm);
  });
});
