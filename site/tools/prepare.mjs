// Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence
// Turns the pictures in tools/source into what the page loads (assets/img), and measures what the page needs to know
// about them (assets/art.js). Needs Node 18 or later and sharp (npm i sharp). From the site folder:
//
//   node tools/prepare.mjs              reads tools/source
//   node tools/prepare.mjs <folder>     reads another folder laid out the same way
//
// source/room/       staged, tired, night, after, key, depth (landscape, one camera)
// source/room-tall/  the same six, upright, for phones
// source/views/      spring, summer, autumn, winter: the street outside the window
// source/door/       closed, open (landscape); source/door-tall/ the same, upright
// source/key         the key on its fob, cut out
// source/life/       bedroom, kitchen, linen, welcome, handover
//
// The prompts are in tools/PROMPT-PACK.md, one message for one chat. PNG or WebP, either works.
//
// An image tool keeps a picture's framing only roughly, so every edit is laid on the picture it was made from: the
// tired, night and morning-after rooms, the window key and the depth map on the staged room, and the open door on the
// closed one. Each is a search over scale and offset, coarse then fine, on the pictures' edges (a room at night
// changes every pixel's tone but not where the window bars and the cornice are), ignoring the fifth of the picture
// that differs most (the furniture that the edit changed), and is kept only when it beats leaving the picture where it
// is by a clear margin. The key becomes the window's glass as a grey mask (white is glass), cleaned of specks; the
// depth map is turned grey and softened so the room's tilt under the pointer never tears. The door's opening is found
// where the open door differs from the closed one, so the camera knows where to go in. The key's fob is trimmed and
// the coloured fringe an image tool leaves at a cut-out's edge is taken back to the fob's own colour.
import sharp from "sharp";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] || path.join(here, "source"));
const out = path.join(here, "..", "assets", "img");
const exists = (p) => stat(p).then(() => true, () => false);
async function find(name) {
  for (const ext of [".png", ".webp", ".jpg"]) { const p = path.join(src, name + ext); if (await exists(p)) return p; }
  return null;
}
const need = async (name) => { const p = await find(name); if (!p) throw new Error(`tools/source/${name} is missing`); return p; };

/** A picture's edges (how sharply it changes at each pixel) as grey levels at a width. */
async function edges(input, width) {
  const { data, info } = await sharp(input).removeAlpha().greyscale().resize({ width }).blur(0.7).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, e = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    e[i] = Math.min(255, 2 * (Math.abs(data[i + 1] - data[i - 1]) + Math.abs(data[i + w] - data[i - w])));
  }
  return { m: e, w, h };
}

/** How unalike two edge maps are with b scaled by s about its corner and moved by (dx, dy): the mean of the best 80%. */
function score(a, b, s, dx, dy, stride) {
  const hist = new Uint32Array(256);
  let n = 0;
  for (let y = 0; y < a.h; y += stride) {
    const by = Math.round((y - dy) / s);
    if (by < 0 || by >= b.h) continue;
    for (let x = 0; x < a.w; x += stride) {
      const bx = Math.round((x - dx) / s);
      if (bx < 0 || bx >= b.w) continue;
      hist[Math.min(255, Math.abs(a.m[y * a.w + x] - b.m[by * b.w + bx]) | 0)]++;
      n++;
    }
  }
  if (n < (a.w * a.h) / (stride * stride) / 2) return Infinity;
  let keep = Math.floor(n * 0.8), sum = 0, count = 0;
  for (let v = 0; v < 256 && keep > 0; v++) { const t = Math.min(hist[v], keep); sum += v * t; count += t; keep -= t; }
  return sum / count;
}

/** The scale and offset (in the base's full pixels) that lay an edit over its base, or none if no move clearly helps. */
async function register(baseFile, editFile) {
  const bm = await sharp(baseFile).metadata(), em = await sharp(editFile).metadata();
  // Both are compared at one width, so s is the edit's scale relative to the base and (dx, dy) is in the base's pixels.
  let best = { s: 1, dx: 0, dy: 0, v: Infinity };
  const levels = [
    { w: 192, range: 0.05, step: 0.01, span: 5 },
    { w: 384, range: 0.012, step: 0.004, span: 3 },
    { w: 768, range: 0.004, step: 0.002, span: 2 },
  ];
  for (const L of levels) {
    const f = L.w / bm.width;
    const a = await edges(baseFile, L.w), b = await edges(editFile, L.w);
    let found = { ...best, v: Infinity };
    for (let s = best.s - L.range; s <= best.s + L.range + 1e-9; s += L.step) {
      for (let dy = -L.span; dy <= L.span; dy++) for (let dx = -L.span; dx <= L.span; dx++) {
        const cx = Math.round(best.dx * f) + dx, cy = Math.round(best.dy * f) + dy;
        const v = score(a, b, s, cx, cy, 1);
        if (v < found.v) found = { s, dx: cx / f, dy: cy / f, v };
      }
    }
    best = found;
  }
  const a = await edges(baseFile, 768), b = await edges(editFile, 768);
  const still = score(a, b, 1, 0, 0, 1);
  const native = bm.width / em.width;
  return best.v < still * 0.92 ? { ...best, s: best.s * native } : { s: native, dx: 0, dy: 0, v: still };
}

/** An edit scaled and moved onto its base's canvas; where it no longer reaches, its own edge is carried out. */
async function placed(baseFile, editFile, fit) {
  const bm = await sharp(baseFile).metadata(), em = await sharp(editFile).metadata();
  const w = Math.round(em.width * fit.s), h = Math.round(em.height * fit.s);
  const left = Math.round(fit.dx), top = Math.round(fit.dy);
  const pad = { top: Math.max(0, top), left: Math.max(0, left), bottom: Math.max(0, bm.height - (top + h)), right: Math.max(0, bm.width - (left + w)) };
  const big = await sharp(editFile).removeAlpha().resize(w, h).extend({ ...pad, extendWith: "copy" }).png().toBuffer();
  return sharp(big).extract({ left: Math.max(0, -left), top: Math.max(0, -top), width: bm.width, height: bm.height }).png().toBuffer();
}

const round = (f) => `scale ${f.s.toFixed(4)}, offset ${f.dx.toFixed(1)},${f.dy.toFixed(1)}`;
const share = (v, n) => +(v / n).toFixed(4);

/** A key's glass (pure magenta, give or take) as a grey mask, specks under four pixels across taken out. */
async function windowMask(keyBuf, w, h) {
  const { data } = await sharp(keyBuf).resize(w, h).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = w * h, m = new Uint8Array(n);
  for (let i = 0; i < n; i++) m[i] = Math.min(data[i * 3], data[i * 3 + 2]) - data[i * 3 + 1] > 40 ? 1 : 0;
  // An opening by two pixels: specks go, the panes stay.
  const pass = (src, take, r) => {
    const o = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = take ? 1 : 0;
      for (let d = -r; d <= r; d++) {
        const xx = Math.min(w - 1, Math.max(0, x + d));
        v = take ? Math.min(v, src[y * w + xx]) : Math.max(v, src[y * w + xx]);
      }
      o[y * w + x] = v;
    }
    const o2 = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = take ? 1 : 0;
      for (let d = -r; d <= r; d++) {
        const yy = Math.min(h - 1, Math.max(0, y + d));
        v = take ? Math.min(v, o[yy * w + x]) : Math.max(v, o[yy * w + x]);
      }
      o2[y * w + x] = v;
    }
    return o2;
  };
  const opened = pass(pass(m, true, 2), false, 2);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  const grey = Buffer.alloc(n);
  for (let i = 0; i < n; i++) {
    grey[i] = opened[i] ? 255 : 0;
    if (opened[i]) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return { grey, box: x1 < 0 ? null : [share(x0, w), share(y0, h), share(x1 + 1, w), share(y1 + 1, h)] };
}

/** Where two lined-up pictures differ most: the box round the rows and columns whose difference stands out. */
async function differs(aBuf, bBuf, w, h) {
  const a = (await sharp(aBuf).resize(w, h).greyscale().raw().toBuffer());
  const b = (await sharp(bBuf).resize(w, h).greyscale().raw().toBuffer());
  const col = new Float32Array(w), row = new Float32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.abs(a[y * w + x] - b[y * w + x]) > 40 ? 1 : 0; col[x] += d; row[y] += d; }
  const span = (arr, len) => {
    const max = Math.max(...arr), lim = max * 0.35;
    let s = arr.findIndex((v) => v > lim), e = len - 1 - [...arr].reverse().findIndex((v) => v > lim);
    return [s, e + 1];
  };
  const [x0, x1] = span(col, w), [y0, y1] = span(row, h);
  return [share(x0, w), share(y0, h), share(x1, w), share(y1, h)];
}

async function writeWebp(buf, file, opts = {}) {
  await mkdir(path.dirname(file), { recursive: true });
  let img = sharp(buf);
  if (opts.width) img = img.resize({ width: opts.width });
  if (opts.grey) img = img.greyscale();
  await img.webp({ quality: opts.q ?? 82, alphaQuality: 90, effort: 5, ...(opts.lossless ? { lossless: true } : {}) }).toFile(file);
}

async function room(set, art) {
  const base = await need(`${set}/staged`);
  const meta = await sharp(base).metadata();
  const W = meta.width, H = meta.height;
  await writeWebp(await sharp(base).png().toBuffer(), path.join(out, set, "staged.webp"));
  for (const state of ["tired", "night", "after"]) {
    const file = await need(`${set}/${state}`);
    const fit = await register(base, file);
    console.log(`${set}/${state}: ${round(fit)}`);
    await writeWebp(await placed(base, file, fit), path.join(out, set, `${state}.webp`));
  }
  // The window: the key laid on the staged room, then its glass as a mask.
  const keyFile = await need(`${set}/key`);
  const kfit = await register(base, keyFile);
  console.log(`${set}/key: ${round(kfit)}`);
  const win = await windowMask(await placed(base, keyFile, kfit), Math.round(W / 2), Math.round(H / 2));
  await writeWebp(await sharp(win.grey, { raw: { width: Math.round(W / 2), height: Math.round(H / 2), channels: 1 } }).blur(0.6).png().toBuffer(), path.join(out, set, "window.webp"), { q: 90, grey: true });
  // The depth: lined up, grey, softened.
  const depthFile = await need(`${set}/depth`);
  const dfit = await register(base, depthFile);
  console.log(`${set}/depth: ${round(dfit)}`);
  const depth = await sharp(await placed(base, depthFile, dfit)).greyscale().resize(Math.round(W / 2), Math.round(H / 2)).blur(3).png().toBuffer();
  await writeWebp(depth, path.join(out, set, "depth.webp"), { q: 90, grey: true });
  art[set] = { w: W, h: H, window: win.box };
}

async function door(set, art) {
  const closed = await need(`${set}/closed`), open = await need(`${set}/open`);
  const meta = await sharp(closed).metadata();
  const fit = await register(closed, open);
  console.log(`${set}/open: ${round(fit)}`);
  const openBuf = await placed(closed, open, fit);
  await writeWebp(await sharp(closed).png().toBuffer(), path.join(out, set, "closed.webp"));
  await writeWebp(openBuf, path.join(out, set, "open.webp"));
  const box = await differs(await sharp(closed).png().toBuffer(), openBuf, 384, Math.round(384 * meta.height / meta.width));
  art[set] = { w: meta.width, h: meta.height, opening: box };
  console.log(`${set}: the opening is ${box.join(", ")}`);
}

async function key(art) {
  const file = await need("key");
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height, n = w * h;
  // A cut-out's soft edge keeps the colour of whatever it was cut from; take each edge pixel back to the solid colour
  // nearest it inside the cut-out, and stretch the alpha so the haze goes.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let i = 0; i < n; i++) {
    let a = data[i * 4 + 3];
    a = a < 24 ? 0 : a > 232 ? 255 : Math.round(((a - 24) / 208) * 255);
    data[i * 4 + 3] = a;
    if (a > 8) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (data[i * 4 + 3] === 0 || data[i * 4 + 3] === 255) continue;
    for (let r = 1; r < 6; r++) {
      let got = -1;
      for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx;
        if (data[j * 4 + 3] === 255) { got = j; break; }
      }
      if (got >= 0) { for (let k = 0; k < 3; k++) data[i * 4 + k] = data[got * 4 + k]; break; }
    }
  }
  const m = 10;
  const crop = { left: Math.max(0, x0 - m), top: Math.max(0, y0 - m) };
  crop.width = Math.min(w - crop.left, x1 - x0 + 2 * m); crop.height = Math.min(h - crop.top, y1 - y0 + 2 * m);
  const buf = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract(crop).png().toBuffer();
  const outW = Math.min(520, crop.width);
  await writeWebp(buf, path.join(out, "key.webp"), { width: outW, q: 88 });
  // The ring's top: the topmost solid row's middle, the point the key hangs from.
  let top = null;
  for (let y = 0; y < crop.height && !top; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < crop.width; x++) { const i = ((y + crop.top) * w + x + crop.left) * 4 + 3; if (data[i] > 200) { if (a < 0) a = x; b = x; } }
    if (a >= 0) top = [share((a + b) / 2, crop.width), share(y, crop.height)];
  }
  art.key = { w: outW, h: Math.round((crop.height * outW) / crop.width), hang: top };
}

async function main() {
  const art = {};
  await room("room", art);
  await room("room-tall", art);
  await door("door", art);
  await door("door-tall", art);
  await key(art);
  for (const v of ["spring", "summer", "autumn", "winter"]) await writeWebp(await sharp(await need(`views/${v}`)).png().toBuffer(), path.join(out, "views", `${v}.webp`), { width: 1280, q: 80 });
  for (const l of ["bedroom", "kitchen", "linen", "welcome", "handover"]) {
    const f = await need(`life/${l}`);
    await writeWebp(await sharp(f).png().toBuffer(), path.join(out, "life", `${l}.webp`), { width: 1400, q: 80 });
    await writeWebp(await sharp(f).png().toBuffer(), path.join(out, "life", `${l}-s.webp`), { width: 760, q: 78 });
  }
  await writeFile(path.join(here, "..", "assets", "art.js"), `// Written by tools/prepare.mjs: what was measured in the pictures. Do not edit by hand.\nexport const ART = ${JSON.stringify(art, null, 2)};\n`);
  console.log("art.js written");
}
main().catch((e) => { console.error(e); process.exit(1); });
