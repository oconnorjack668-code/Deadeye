// src/lib/video/mp4Duration.ts
// Writes the real length into an MP4 that MediaRecorder made.
//
// Chrome records MP4 in fragments: a header (moov) that describes the tracks,
// then a run of moof+mdat pairs, each a few seconds of video. It leaves the
// length in the header at 0, which means "unknown", and the first fragment's
// own length in the track header. Players then showed a 62 s tracker video as
// 3 seconds long and kept playing past the end of the bar (founder, 2 Dec 2026).
//
// The length is all there in the fragments: each one lists how long every
// frame lasts. So it is added up and written into the header: the movie
// (mvhd), each track (tkhd, mdhd) and the fragment header (mehd, which says
// how long the fragmented movie is and is added when missing). Nothing else is
// touched. The fragments find their data from their own start, not the file's
// (default-base-is-moof), so a header a few bytes longer moves nothing they
// point at; a file whose fragments point at absolute positions is left as it is.

interface Box {
  type: string;
  start: number;
  /** Where the payload starts: after the size and type, and a 64-bit size if used. */
  body: number;
  end: number;
}

function readBoxes(view: DataView, start: number, end: number): Box[] {
  const boxes: Box[] = [];
  let at = start;
  while (at + 8 <= end) {
    let size = view.getUint32(at);
    const type = String.fromCharCode(view.getUint8(at + 4), view.getUint8(at + 5), view.getUint8(at + 6), view.getUint8(at + 7));
    let body = at + 8;
    if (size === 1) {
      if (at + 16 > end) break;
      size = Number(view.getBigUint64(at + 8));
      body = at + 16;
    } else if (size === 0) {
      size = end - at;
    }
    if (size < body - at || at + size > end) break;
    boxes.push({ type, start: at, body, end: at + size });
    at += size;
  }
  return boxes;
}

const child = (view: DataView, box: Box, type: string) => readBoxes(view, box.body, box.end).filter((b) => b.type === type);

/** Writes a v0 (32-bit) or v1 (64-bit) field, by the box's version byte. */
function writeSized(view: DataView, at: number, wide: boolean, value: number) {
  if (wide) view.setBigUint64(at, BigInt(Math.round(value)));
  else view.setUint32(at, Math.min(0xffffffff, Math.round(value)));
}

/**
 * Where the timescale and duration sit in an mvhd or mdhd (same layout up to
 * the duration), and in a tkhd (a track id and a reserved word in between, and
 * no timescale of its own).
 */
function headerFields(view: DataView, box: Box): { wide: boolean; timescale: number | null; duration: number } {
  const wide = view.getUint8(box.body) === 1;
  const times = box.body + 4 + (wide ? 16 : 8);
  if (box.type === 'tkhd') return { wide, timescale: null, duration: times + 8 };
  return { wide, timescale: times, duration: times + 4 };
}

/**
 * The same bytes with the length written in, or the input unchanged when it is
 * not a fragmented MP4 this can safely fix (or already has a length).
 */
export function withMp4Duration(input: ArrayBuffer): ArrayBuffer {
  const view = new DataView(input);
  const top = readBoxes(view, 0, input.byteLength);
  const moov = top.find((b) => b.type === 'moov');
  const moofs = top.filter((b) => b.type === 'moof');
  if (!moov || !moofs.length) return input;

  const mvhd = child(view, moov, 'mvhd')[0];
  if (!mvhd) return input;
  const movie = headerFields(view, mvhd);
  const movieScale = view.getUint32(movie.timescale!);
  if (!movieScale) return input;

  // Each track: its id, timescale, and the default frame length if fragments omit it
  const tracks = new Map<number, { trak: Box; scale: number; total: number; defaultDuration: number }>();
  for (const trak of child(view, moov, 'trak')) {
    const tkhd = child(view, trak, 'tkhd')[0];
    const mdia = child(view, trak, 'mdia')[0];
    const mdhd = mdia && child(view, mdia, 'mdhd')[0];
    if (!tkhd || !mdhd) return input;
    const wide = view.getUint8(tkhd.body) === 1;
    const id = view.getUint32(tkhd.body + 4 + (wide ? 16 : 8));
    const scale = view.getUint32(headerFields(view, mdhd).timescale!);
    tracks.set(id, { trak, scale, total: 0, defaultDuration: 0 });
  }
  const mvex = child(view, moov, 'mvex')[0];
  if (!mvex) return input;
  for (const trex of child(view, mvex, 'trex')) {
    const t = tracks.get(view.getUint32(trex.body + 4));
    if (t) t.defaultDuration = view.getUint32(trex.body + 12);
  }

  // Add up every frame of every fragment
  for (const moof of moofs) {
    for (const traf of child(view, moof, 'traf')) {
      const tfhd = child(view, traf, 'tfhd')[0];
      if (!tfhd) return input;
      const flags = view.getUint32(tfhd.body) & 0xffffff;
      // An absolute data position would move when the header grows
      if (flags & 0x1) return input;
      const track = tracks.get(view.getUint32(tfhd.body + 4));
      if (!track) return input;
      let at = tfhd.body + 8;
      if (flags & 0x2) at += 4; // sample description index
      const fragmentDefault = flags & 0x8 ? view.getUint32(at) : track.defaultDuration;
      for (const trun of child(view, traf, 'trun')) {
        const runFlags = view.getUint32(trun.body) & 0xffffff;
        const count = view.getUint32(trun.body + 4);
        if (!(runFlags & 0x100)) {
          track.total += count * fragmentDefault;
          continue;
        }
        let p = trun.body + 8;
        if (runFlags & 0x1) p += 4; // data offset
        if (runFlags & 0x4) p += 4; // first sample flags
        const stride = 4 * [0x100, 0x200, 0x400, 0x800].filter((f) => runFlags & f).length;
        for (let i = 0; i < count; i++) {
          if (p + 4 > trun.end) return input;
          track.total += view.getUint32(p);
          p += stride;
        }
      }
    }
  }

  const seconds = Math.max(...[...tracks.values()].map((t) => (t.scale ? t.total / t.scale : 0)));
  if (!(seconds > 0)) return input;
  const movieDuration = seconds * movieScale;

  // Patch the header in a copy, then add mehd if it has none
  const out = input.slice(0);
  const o = new DataView(out);
  writeSized(o, movie.duration, movie.wide, movieDuration);
  for (const t of tracks.values()) {
    const tkhd = child(view, t.trak, 'tkhd')[0];
    const mdhd = child(view, child(view, t.trak, 'mdia')[0], 'mdhd')[0];
    const tk = headerFields(view, tkhd);
    writeSized(o, tk.duration, tk.wide, (t.total / t.scale) * movieScale);
    const md = headerFields(view, mdhd);
    writeSized(o, md.duration, md.wide, t.total);
  }
  const mehd = child(view, mvex, 'mehd')[0];
  if (mehd) {
    writeSized(o, mehd.body + 4, view.getUint8(mehd.body) === 1, movieDuration);
    return out;
  }

  // mehd v1: size, type, version and flags, a 64-bit duration. It goes first
  // in mvex, and mvex and moov grow by its size
  const add = 20;
  const box = new Uint8Array(add);
  const b = new DataView(box.buffer);
  b.setUint32(0, add);
  box.set([0x6d, 0x65, 0x68, 0x64], 4); // "mehd"
  b.setUint32(8, 0x01000000);
  b.setBigUint64(12, BigInt(Math.round(movieDuration)));
  if (moov.body !== moov.start + 8 || mvex.body !== mvex.start + 8) return out; // 64-bit sizes: leave the length patch only
  const result = new Uint8Array(out.byteLength + add);
  const src = new Uint8Array(out);
  result.set(src.subarray(0, mvex.body), 0);
  result.set(box, mvex.body);
  result.set(src.subarray(mvex.body), mvex.body + add);
  const r = new DataView(result.buffer);
  r.setUint32(moov.start, moov.end - moov.start + add);
  r.setUint32(mvex.start, mvex.end - mvex.start + add);
  return result.buffer;
}

/** A recorded blob with its length written in when it is an MP4 that needs it. */
export async function fixRecordedDuration(blob: Blob): Promise<Blob> {
  if (!blob.type.includes('mp4')) return blob;
  try {
    const fixed = withMp4Duration(await blob.arrayBuffer());
    return new Blob([fixed], { type: blob.type });
  } catch {
    return blob;
  }
}
