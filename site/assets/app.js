// Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence
// Spatial Property Management: one flat, from its front door to the income report, as a film of eight scenes.
// One scroll, swipe or key press moves one scene. Everything that arrives while a move plays is dropped and marks its
// gesture as spent, so a long trackpad glide moves one scene and no more; a fresh gesture is needed after landing.
// assets/room-gl.js draws the pictures; this file decides what is drawn when, and runs each scene's own controls.
// window.__seek(q) draws any instant of the gallery card's film, window.__poster() the poster.

import { BRAND, EXAMPLE, CURRENCY, STORE, MARK, SCENES, MONTHS, STATEMENT, QUIZ, STEPS, SERVICES, FIT, FAQ, REVIEWS, COPY } from "./data.js";
import { ART } from "./art.js";
import { createStage, loadPicture } from "./room-gl.js";

window.__film = true;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const lines = (arr) => arr.map((l) => `<span>${esc(l)}</span>`).join("");
const money = (n) => `${n < 0 ? "-" : ""}${CURRENCY}${Math.abs(Math.round(n)).toLocaleString("en-GB")}`;

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touchy = matchMedia("(hover: none)").matches;
const film = $("[data-film]");
const stageEl = $("[data-stage]");
const canvas = $("[data-gl]");
const keyEl = $("[data-key]");
const bar = $("[data-bar]");
const panel = $("[data-copy-panel]");
const pinsEl = $("[data-pins]");
const finder = $("[data-finder]");
const flash = $("[data-flash]");
const hint = $("[data-hint]");
const dotsEl = $("[data-dots]");
const LAST = SCENES.length - 1;
const ID = SCENES.map((s) => s.id);
const stage = createStage(canvas);

const CREAM = [0.965, 0.94, 0.9];
const GREEN = [0.078, 0.161, 0.122];
const TINT = { winter: [0.88, 0.94, 1.05], spring: [0.98, 1.01, 0.94], summer: [1.05, 0.99, 0.88], autumn: [1.05, 0.9, 0.78] };
// How long each move takes, in seconds: the move out of scene i into scene i + 1.
const MOVES = [2.5, 1.6, 1.7, 1.6, 1.5, 1.8, 1.9];
const PAR = 0.016;

/* ---------------------------------------------------------------- words */

function buildWords() {
  document.title = COPY.title;
  $$("[data-mark-path]").forEach((p) => p.setAttribute("d", MARK.d));
  $("[data-brand-name]").textContent = BRAND.name.toUpperCase();
  $("[data-brand-line]").textContent = BRAND.line;
  $("[data-brand-full]").textContent = BRAND.full;
  $$("[data-copy]").forEach((el) => {
    const v = COPY[el.dataset.copy];
    if (v == null) return;
    if (Array.isArray(v)) el.innerHTML = lines(v);
    else el.textContent = v;
  });
  $("[data-skip]").textContent = COPY.skip;
  $("[data-nav]").innerHTML = COPY.nav.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join("");
  dotsEl.innerHTML = SCENES.map((s, i) => `<button type="button" data-go="${i}" aria-label="${esc(s.kicker.replace(/^\d+ · /, ""))}"><span>${esc(s.kicker.replace(/^\d+ · /, ""))}</span></button>`).join("");
  $("[data-steps]").innerHTML = STEPS.map((s) => `<li><img src="assets/img/life/${s.pic}-s.webp" srcset="assets/img/life/${s.pic}-s.webp 760w, assets/img/life/${s.pic}.webp 1400w" sizes="(max-width: 800px) 100vw, 31vw" alt="" loading="lazy" decoding="async"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");
  $("[data-services]").innerHTML = SERVICES.map((s) => `<li><b>${esc(s.title)}</b><span>${esc(s.text)}</span></li>`).join("");
  $("[data-fit-good]").innerHTML = FIT.good.map((t) => `<li>${esc(t)}</li>`).join("");
  $("[data-fit-agreed]").innerHTML = FIT.agreed.map((t) => `<li>${esc(t)}</li>`).join("");
  $("[data-reviews-title]").textContent = REVIEWS.title;
  $("[data-reviews]").innerHTML = [0, 1, 2].map(() => `<div>${esc(REVIEWS.empty)}</div>`).join("");
  $("[data-faq]").innerHTML = FAQ.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
  const phone = $("[data-phone]"), wa = $("[data-whatsapp]");
  if (STORE.phone) { phone.href = `tel:${STORE.phone.replace(/[^\d+]/g, "")}`; phone.textContent = COPY.call; phone.hidden = false; }
  if (STORE.whatsapp) { wa.href = `https://wa.me/${STORE.whatsapp.replace(/\D/g, "")}`; wa.textContent = COPY.whatsapp; wa.rel = "noopener"; wa.target = "_blank"; wa.hidden = false; }
}

function setCopy(i) {
  const s = SCENES[i];
  if (panel.dataset.for === String(i)) return;
  panel.dataset.for = String(i);
  $("[data-c-kicker]").textContent = s.kicker;
  $("[data-c-title]").innerHTML = lines(s.title);
  $("[data-c-line]").textContent = (touchy && s.touch) || s.line;
  let acts = "";
  if (i === 0) acts = `<a class="btn btn-gold" href="#offer" data-go="${LAST}">${esc(s.cta)}</a><button class="btn btn-ghost" type="button" data-next>${esc(s.next)}</button>`;
  if (i === 6) acts = `<a class="btn btn-gold" href="#offer" data-go="${LAST}">${esc(COPY.ctaButton)}</a>`;
  $("[data-c-actions]").innerHTML = acts;
}
function copyOn(i) {
  setCopy(i);
  panel.style.removeProperty("--show");
  panel.classList.remove("is-on");
  void panel.offsetWidth;
  panel.classList.add("is-on");
}
const copyOff = () => panel.classList.remove("is-on");

/* ---------------------------------------------------------------- the pictures */

let W = 1, H = 1, tall = false, BAR = 76;
const R = () => (tall ? "room-tall" : "room");
const D = () => (tall ? "door-tall" : "door");
const loading = new Map();
let viewAspect = 1.5;
function need(key) {
  if (!loading.has(key)) {
    loading.set(key, loadPicture(`assets/img/${key}.webp`).then((im) => {
      if (im) {
        stage.add(key, im);
        if (key.startsWith("views/")) viewAspect = im.naturalWidth / im.naturalHeight;
      }
      return im;
    }));
  }
  return loading.get(key);
}
const firstSet = () => [`${D()}/closed`];
const roomSet = () => [`${D()}/open`, `${R()}/tired`, `${R()}/depth`, `${R()}/staged`, `${R()}/window`, "views/summer", `${R()}/night`, `${R()}/after`, "views/autumn", "views/winter", "views/spring"];
const loadAll = () => Promise.all([...firstSet(), ...roomSet()].map(need));

/** The part of a picture laid over the screen, as [left, top, width, height] in the picture's own 0 to 1 space. */
function fitFor(art, fx = 0.5, fy = 0.5) {
  const ia = art.w / art.h, sa = W / H;
  if (sa > ia) { const sy = ia / sa; return [0, fy * (1 - sy), 1, sy]; }
  const sx = sa / ia;
  return [fx * (1 - sx), 0, sx, 1];
}
const base = () => ({ a: null, b: null, mix: 0, wipe: false, maskOn: false, depth: null, win: null, v0: null, v1: null, vmix: 0, von: 0, winBox: [0, 0, 1, 1], winAspect: 1, viewAspect, fit: [0, 0, 1, 1], cam: [0.5, 0.5, 1], par: [0, 0], tint: [1, 1, 1, 0], fade: [0, 0, 0, 0], spot: [0.5, 0.5, 0.2, 0] });
const parallax = (k = 1) => (reduce ? [0, 0] : [(0.5 - live.px) * PAR * k, (0.5 - live.py) * PAR * 0.6 * k]);

function door(extra = {}) {
  const art = ART[D()];
  return { ...base(), a: `${D()}/closed`, b: `${D()}/open`, fit: fitFor(art, 0.5, 0.5), ...extra };
}
function room(name, extra = {}) {
  const art = ART[R()];
  const [fx, fy] = extra.focus || [0.5, 0.5];
  const p = { ...base(), a: `${R()}/${name}`, depth: `${R()}/depth`, fit: fitFor(art, fx, fy), cam: [0.5, 0.5, 1.045], par: parallax(), ...extra };
  delete p.focus;
  return p;
}
const doorMid = () => { const o = ART[D()].opening; return [(o[0] + o[2]) / 2, (o[1] + o[3]) / 2]; };
const winMid = () => { const w = ART[R()].window; return [(w[0] + w[2]) / 2, (w[1] + w[3]) / 2]; };
function winExtra() {
  const art = ART[R()], w = art.window;
  return { win: `${R()}/window`, winBox: w, winAspect: ((w[2] - w[0]) * art.w) / ((w[3] - w[1]) * art.h), viewAspect };
}
// Where the room is held for each scene on an upright screen, so its subject is in view: the window for the seasons.
const focusOf = (i) => (!tall ? [0.5, 0.5] : i === 3 ? [0.86, 0.5] : i === 2 ? [0.42, 0.5] : [0.5, 0.5]);
const pricingCam = () => { const [x, y] = winMid(); return [x, y, tall ? 1.12 : 1.1]; };
const seasonOf = (m) => MONTHS[m].season;

/* ---------------------------------------------------------------- what each scene looks like at rest */

const live = {
  px: 0.5, py: 0.5, tx: 0.5, ty: 0.5, over: false, mouse: false,
  key: { a: 0, w: 0, lastTx: 0.5 },
  pin: -1, spot: 0, spotAt: [0.5, 0.5],
  month: 6, sFrom: "summer", sTo: "summer", sAt: 0, vmix: 1, auto: true, nextAuto: 0,
  clean: 0, cleanGoal: 0, done: false,
};

function rest(i) {
  switch (ID[i]) {
    case "door": {
      const amt = live.mouse && live.over && !reduce ? 0.28 : 0;
      const [ox, oy, sx, sy] = fitFor(ART[D()]);
      return door({ spot: [ox + live.px * sx, oy + live.py * sy, 0.32, amt] });
    }
    case "long-let": return room("tired", { focus: focusOf(1), tint: [0.95, 0.97, 1.0, 0.6], spot: [live.spotAt[0], live.spotAt[1], 0.16, live.spot * 0.85] });
    case "staged": return room("staged", { focus: focusOf(2) });
    case "pricing": return room("staged", { focus: focusOf(3), cam: pricingCam(), ...winExtra(), v0: `views/${live.sFrom}`, v1: `views/${live.sTo}`, vmix: live.vmix, von: 1, tint: [...tintNow(), 0.6] });
    case "guests": return room("night", { focus: focusOf(4) });
    case "turnover": return room("after", { focus: focusOf(5), b: `${R()}/staged`, maskOn: true, mix: live.clean });
    case "report": return room("staged", { focus: focusOf(6), fade: [...GREEN, 0.86] });
    case "offer": return door({ a: `${D()}/open`, cam: [0.5, 0.55, 1.03], fade: [...GREEN, 0.12] });
  }
  return door();
}
function tintNow() {
  const a = TINT[live.sFrom], b = TINT[live.sTo];
  return a.map((v, k) => lerp(v, b[k], live.vmix));
}

/* ---------------------------------------------------------------- the moves between scenes (p from 0 to 1, forwards) */

function keyHome() {
  // On a phone the words fill the top, so the key hangs below them, to the right of the door.
  const h = tall ? Math.min(H * 0.2, 190) : Math.min(H * 0.4, 380);
  return { x: tall ? W * 0.84 : W * 0.735, y: tall ? H * 0.43 : BAR + 16, h, s: 1, a: live.key.a, o: 1 };
}
const keyGone = () => ({ ...keyHome(), o: 0 });
// Where the key turns: the lock on the front door, in the door picture's own space.
const LOCK = { door: [0.566, 0.548], "door-tall": [0.612, 0.545] };

const T = [
  // The key turns in the lock, the door opens, and the camera goes in through it into the flat as it is let today.
  (p) => {
    const k0 = keyHome();
    const lock = toScreen(door(), ...LOCK[D()]);
    const kq = ease(seg(p, 0, 0.2));
    const key = { x: lerp(k0.x, lock[0], kq), y: lerp(k0.y, lock[1] - k0.h * 0.32, kq), h: k0.h, s: lerp(1, 0.6, kq), a: lerp(live.key.a, Math.PI / 2, ease(seg(p, 0.12, 0.26))), o: 1 - seg(p, 0.2, 0.3) };
    if (p < 0.8) {
      const q = p / 0.8;
      const [cx, cy] = doorMid();
      // As the door goes, the hall's light spills out round it.
      const glow = Math.sin(Math.PI * seg(q, 0.14, 0.62));
      return { key, plate: door({ mix: smooth(seg(q, 0.2, 0.42)), cam: [cx, cy, 1 + 3.6 * Math.pow(seg(q, 0.36, 1), 2.2)], spot: [cx, cy, 0.2, 0.75 * glow], fade: [...CREAM, smooth(seg(q, 0.74, 1))] }) };
    }
    const q = (p - 0.8) / 0.2;
    return { key, plate: room("tired", { focus: focusOf(1), cam: [0.5, 0.5, lerp(1.16, 1.045, ease(q))], tint: [0.95, 0.97, 1.0, 0.6], fade: [...CREAM, 1 - smooth(q)] }) };
  },
  // A wipe of light across the room stages it.
  (p) => ({ plate: room("tired", { focus: focusOf(2), b: `${R()}/staged`, wipe: true, mix: ease(p), tint: [0.95, 0.97, 1.0, 0.6 * (1 - p)] }) }),
  // The camera leans towards the window and the view behind the glass comes in.
  (p) => {
    const e = ease(p), c = pricingCam();
    const f0 = focusOf(2), f1 = focusOf(3);
    return { plate: room("staged", { focus: [lerp(f0[0], f1[0], e), 0.5], cam: [lerp(0.5, c[0], e), lerp(0.5, c[1], e), lerp(1.045, c[2], e)], ...winExtra(), v0: `views/${live.sTo}`, v1: `views/${live.sTo}`, von: smooth(seg(p, 0.25, 1)), tint: [...TINT[live.sTo], 0.6 * e] }) };
  },
  // The day goes and the lamps come on.
  (p) => {
    const e = ease(p), c = pricingCam();
    const f0 = focusOf(3), f1 = focusOf(4);
    return { plate: room("staged", { focus: [lerp(f0[0], f1[0], e), 0.5], b: `${R()}/night`, mix: smooth(seg(p, 0.15, 0.9)), cam: [lerp(c[0], 0.5, e), lerp(c[1], 0.5, e), lerp(c[2], 1.045, e)], ...winExtra(), v0: `views/${live.sTo}`, v1: `views/${live.sTo}`, von: 1 - smooth(seg(p, 0, 0.6)), tint: [...tintNow(), 0.6 * (1 - e)] }) };
  },
  // Morning: the guests have gone and left the room lived in.
  (p) => ({ plate: room("night", { focus: focusOf(5), b: `${R()}/after`, mix: ease(p) }) }),
  // The clean finishes itself, and the room sinks into the statement.
  (p) => ({ plate: room("after", { focus: focusOf(6), b: `${R()}/staged`, maskOn: true, mix: Math.max(live.clean, ease(seg(p, 0, 0.55))), fade: [...GREEN, 0.86 * smooth(seg(p, 0.25, 1))] }) }),
  // Out of the statement and back to the front door, open now.
  (p) => {
    if (p < 0.45) return { plate: room("staged", { focus: focusOf(6), fade: [...GREEN, lerp(0.86, 1, smooth(p / 0.45))] }) };
    const q = (p - 0.45) / 0.55;
    return { plate: door({ a: `${D()}/open`, cam: [0.5, 0.55, lerp(1.2, 1.03, ease(q))], fade: [...GREEN, lerp(1, 0.12, smooth(q))] }) };
  },
];

/** The look of any instant of the film: at rest on scene i, or part way along a move. */
function look(s) {
  if (s.rest != null) return { plate: rest(s.rest), key: s.rest === 0 ? keyHome() : keyGone() };
  const { from, to, p } = s;
  if (s.kind === "step" && !reduce) {
    const fwd = to > from;
    const r = fwd ? T[from](p) : T[to](1 - p);
    if (!r.key) r.key = keyGone();
    return r;
  }
  // A jump (or any move under reduced motion) goes through a wash of cream.
  const out = p < 0.5;
  const plate = rest(out ? from : to);
  plate.fade = [...CREAM, out ? smooth(p * 2) : smooth(2 - p * 2)];
  const k = (out ? from : to) === 0 ? keyHome() : keyGone();
  k.o *= out ? 1 - smooth(p * 2) : 1 - smooth(2 - p * 2);
  return { plate, key: k };
}

/* ---------------------------------------------------------------- drawing */

let lastPlate = null;
function toScreen(plate, u, v) {
  const [ox, oy, sx, sy] = plate.fit, [cx, cy, z] = plate.cam;
  const fu = cx + (u - cx) * z, fv = cy + (v - cy) * z;
  return [((fu - ox) / sx) * W, ((fv - oy) / sy) * H];
}
function toImage(plate, x, y) {
  const [ox, oy, sx, sy] = plate.fit, [cx, cy, z] = plate.cam;
  const fu = ox + (x / W) * sx, fv = oy + (y / H) * sy;
  return [cx + (fu - cx) / z, cy + (fv - cy) / z];
}
function drawKey(k) {
  const w = (k.h * ART.key.w) / ART.key.h;
  const [hx, hy] = ART.key.hang;
  keyEl.style.width = `${w.toFixed(1)}px`;
  keyEl.style.setProperty("--key-o", k.o.toFixed(3));
  keyEl.style.transform = `translate3d(${(k.x - hx * w).toFixed(1)}px, ${(k.y - hy * k.h).toFixed(1)}px, 0) rotate(${k.a.toFixed(4)}rad) scale(${k.s.toFixed(3)})`;
  keyEl.style.visibility = k.o > 0.001 ? "visible" : "hidden";
}
const scrim = $("[data-scrim]");
function render(s) {
  const { plate, key } = look(s);
  lastPlate = plate;
  stage.draw(plate);
  // The shade behind the words lifts while the picture washes to cream, so the wash reads as light.
  const cream = plate.fade[0] > 0.5 ? plate.fade[3] : 0;
  scrim.style.opacity = (1 - 0.9 * cream).toFixed(3);
  drawKey(key);
  if (s.rest === 1 || (s.from === 1 || s.to === 1)) placePins(plate);
}

/* ---------------------------------------------------------------- moving between scenes */

let beat = 0, moving = false, settledAt = 0, move = null, seeking = false;
function go(to) {
  to = Math.round(clamp(to, 0, LAST));
  if (moving || to === beat || seeking) return false;
  const from = beat;
  leave(from);
  const adj = Math.abs(to - from) === 1;
  const kind = adj ? "step" : "jump";
  const dur = reduce ? 500 : adj ? MOVES[Math.min(from, to)] * 1000 : 1200;
  moving = true;
  move = null;
  film.classList.remove("is-landed");
  copyOff();
  dots(to);
  hint.classList.remove("is-on");
  lockFilm();
  // The move starts once the pictures on both sides of it are in, so a quick first swipe never shows an empty frame.
  Promise.all([...picsOf(from), ...picsOf(to)].map(need)).then(() => {
    if (to === 5 && from !== 6) resetMask();
    film.dataset.scene = ID[to];
    move = { from, to, kind, start: performance.now(), dur, copied: false };
  });
  return true;
}
function picsOf(i) {
  const r = R(), d = D();
  return [
    [`${d}/closed`, `${d}/open`],
    [`${d}/open`, `${r}/tired`, `${r}/depth`],
    [`${r}/tired`, `${r}/staged`, `${r}/depth`],
    [`${r}/staged`, `${r}/depth`, `${r}/window`, `views/${live.sTo}`],
    [`${r}/staged`, `${r}/night`, `${r}/window`, `views/${live.sTo}`],
    [`${r}/night`, `${r}/after`, `${r}/staged`],
    [`${r}/after`, `${r}/staged`],
    [`${r}/staged`, `${d}/open`],
  ][i];
}
const step = (d) => go(beat + d);
function land() {
  beat = move.to;
  moving = false;
  move = null;
  settledAt = performance.now();
  film.classList.add("is-landed");
  if (panel.dataset.for !== String(beat) || !panel.classList.contains("is-on")) copyOn(beat);
  enter(beat);
  lockFilm();
}
function dots(i) { $$("button", dotsEl).forEach((b, k) => (k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"))); }

/* ---------------------------------------------------------------- holding the page to the film */

const atFilm = () => scrollY <= 2;
function lockFilm() {
  root.classList.toggle("film-lock", !seeking && atFilm() && (beat < LAST || moving));
}
// A gesture is every wheel event less than a fifth of a second after the one before, so a trackpad's glide and a
// wheel spun without stopping are one gesture. One gesture moves one scene at most; anything during a move is spent.
const DWELL = 380;
let g = null;
addEventListener("wheel", (e) => {
  if (seeking) return;
  const now = performance.now();
  const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
  if (!g || now - g.last > 200) g = { inside: atFilm(), used: false, out: false, acc: 0, prev: 0, at: 0 };
  g.last = now;
  if (!g.inside || g.out || !atFilm() || Math.abs(e.deltaX) > Math.abs(dy)) return;
  const d = Math.sign(dy), m = Math.abs(dy);
  if (!d) return;
  // At the last scene, a new scroll down goes on to the rest of the page.
  if (beat === LAST && d > 0 && !moving && !g.used && now - settledAt > 700) { g.out = true; root.classList.remove("film-lock"); return; }
  e.preventDefault();
  if (moving || now - settledAt < DWELL) { g.used = true; g.prev = m; return; }
  if (g.used && now - g.at > 500 && m > 60 && m > 3 * g.prev) { g.used = false; g.acc = 0; }
  g.prev = m;
  if (g.used) return;
  g.acc += dy;
  if (Math.abs(g.acc) >= 28) { g.used = true; g.at = now; if (!(d < 0 && beat === 0)) step(d); }
}, { passive: false });

// Touch: a swipe up or down moves one scene; a drag side to side works the scene's own tool.
let tt = null;
addEventListener("touchstart", (e) => {
  if (e.touches.length !== 1) { tt = null; return; }
  const p = e.touches[0];
  tt = { x: p.clientX, y: p.clientY, lx: p.clientX, ly: p.clientY, inside: atFilm(), used: false, out: false, axis: "", ui: Boolean(e.target.closest && e.target.closest(".ui, .actions, .dots, .bar, .pin")) };
}, { passive: true });
addEventListener("touchmove", (e) => {
  if (!tt || !tt.inside || tt.out || seeking) return;
  const p = e.touches[0];
  const dx = p.clientX - tt.x, dy = tt.y - p.clientY;
  if (!tt.axis && Math.hypot(dx, dy) > 8) tt.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
  if (beat === LAST && tt.axis === "y" && dy > 0 && !moving && !tt.used && performance.now() - settledAt > 700) { tt.out = true; root.classList.remove("film-lock"); return; }
  if (!atFilm()) return;
  if (e.cancelable) e.preventDefault();
  if (tt.axis === "x" && !moving && !tt.ui) {
    work(p.clientX, p.clientY, tt.lx, tt.ly, true);
    tt.lx = p.clientX; tt.ly = p.clientY;
    return;
  }
  if (tt.axis === "y" && !tt.used && Math.abs(dy) > 40) {
    tt.used = true;
    if (!moving && performance.now() - settledAt > DWELL && !(dy < 0 && beat === 0)) step(Math.sign(dy));
  }
}, { passive: false });
addEventListener("touchend", () => { tt = null; }, { passive: true });

addEventListener("keydown", (e) => {
  if (seeking || !atFilm() || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target instanceof Element ? e.target : document.body;
  if (t.closest("input, textarea, select, [contenteditable], [role=slider]")) return;
  let d = 0;
  if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey && !t.closest("button, a"))) d = 1;
  if (e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey && !t.closest("button, a"))) d = -1;
  if (!d || (d > 0 && beat === LAST && !moving) || (d < 0 && beat === 0)) return;
  e.preventDefault();
  if (!e.repeat && !moving) step(d);
});
addEventListener("scroll", () => {
  lockFilm();
  bar.classList.toggle("is-solid", scrollY > innerHeight * 0.6);
}, { passive: true });

document.addEventListener("click", (e) => {
  const goTo = e.target.closest("[data-go]");
  if (goTo) {
    e.preventDefault();
    const i = +goTo.dataset.go;
    if (!atFilm()) scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    if (i === beat && !moving && i === LAST) { const f = $("[data-quiz] button, [data-quiz] input"); if (f) f.focus({ preventScroll: true }); }
    go(i);
    return;
  }
  if (e.target.closest("[data-next]")) { e.preventDefault(); step(1); return; }
  // A link to a part of the page lets the page go first, so the jump is not held back by the film.
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute("href") !== "#top") root.classList.remove("film-lock");
}, true);

/* ---------------------------------------------------------------- the pointer */

stageEl.addEventListener("pointermove", (e) => {
  const r = film.getBoundingClientRect();
  live.tx = clamp((e.clientX - r.left) / r.width);
  live.ty = clamp((e.clientY - r.top) / r.height);
  live.over = true;
  live.mouse = e.pointerType === "mouse";
  if (e.pointerType === "mouse" && !moving) work(e.clientX - r.left, e.clientY - r.top, live.lx ?? e.clientX - r.left, live.ly ?? e.clientY - r.top, false);
  live.lx = e.clientX - r.left; live.ly = e.clientY - r.top;
});
stageEl.addEventListener("pointerleave", () => { live.over = false; live.lx = live.ly = null; finder.classList.remove("is-on"); });
film.addEventListener("pointermove", (e) => {
  if (e.target.closest(".stage")) return;
  const r = film.getBoundingClientRect();
  live.tx = clamp((e.clientX - r.left) / r.width);
  live.ty = clamp((e.clientY - r.top) / r.height);
});

/** One move of the pointer or a finger at (x, y) on the film, from (lx, ly). */
function work(x, y, lx, ly, touch) {
  if (seeking) return;
  const id = ID[beat];
  if (id === "staged") {
    finder.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    finder.classList.add("is-on");
  }
  if (id === "turnover" && !live.done && lastPlate) paint(lx, ly, x, y);
  if (id === "pricing" && touch) {
    live.drag = (live.drag || 0) + (x - lx);
    const stepPx = Math.max(24, W / 16);
    while (Math.abs(live.drag) >= stepPx) { const d = Math.sign(live.drag); live.drag -= d * stepPx; setMonth((live.month + d + 12) % 12, true); }
  }
}

stageEl.addEventListener("click", (e) => {
  if (seeking || moving) return;
  if (ID[beat] === "staged") {
    const r = film.getBoundingClientRect();
    snap(e.clientX - r.left, e.clientY - r.top);
  }
});

/* ---------------------------------------------------------------- scene 1: the long let's pins */

const PINS = SCENES[1].pins;
function buildPins() {
  pinsEl.innerHTML = PINS.map((p, i) => `<button class="pin" type="button" data-pin="${i}" aria-label="${esc(p.name)}"><span class="pin-card" role="tooltip"><b>${esc(p.name)}</b><span>${esc(p.text)}</span></span></button>`).join("");
  $$(".pin", pinsEl).forEach((el) => {
    const i = +el.dataset.pin;
    el.addEventListener("pointerenter", () => openPin(i));
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") openPin(-1); });
    el.addEventListener("focus", () => openPin(i));
    el.addEventListener("blur", () => openPin(-1));
    el.addEventListener("click", (e) => { e.stopPropagation(); openPin(live.pin === i && e.pointerType !== "mouse" ? -1 : i); });
  });
}
function openPin(i) {
  live.pin = i;
  $$(".pin", pinsEl).forEach((el, k) => el.classList.toggle("is-open", k === i));
  if (i >= 0) live.spotAt = pinUv(i);
}
const pinUv = (i) => (tall ? PINS[i].tall : PINS[i].wide);
function placePins(plate) {
  $$(".pin", pinsEl).forEach((el, i) => {
    const [x, y] = toScreen(plate, ...pinUv(i));
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    el.classList.toggle("flip", x > W * 0.66);
    el.classList.toggle("flipl", x < W * 0.3);
  });
}

/* ---------------------------------------------------------------- scene 2: the listing photo */

const L = SCENES[2].listing;
const photo = $("[data-listing-photo]");
function buildListing() {
  $("[data-listing-name]").textContent = L.name;
  $("[data-listing-meta]").textContent = L.meta;
  $("[data-listing-tags]").innerHTML = L.tags.map((t) => `<span>${esc(t)}</span>`).join("");
  $("[data-listing-note]").textContent = touchy ? "Tap the room to take the photo" : "Click the room to take the photo";
  frameListing(0.4, 0.62, 0.62);
}
/** Shows the part of the staged room around (u, v), cw wide, in the listing card's photo. */
function frameListing(u, v, cw) {
  const art = ART[R()];
  const box = photo.getBoundingClientRect();
  const aspect = box.width && box.height ? box.width / box.height : 1.1;
  cw = clamp(cw, 0.2, 1);
  const ch = clamp((cw * art.w) / aspect / art.h, 0.05, 1);
  const u0 = clamp(u - cw / 2, 0, 1 - cw), v0 = clamp(v - ch / 2, 0, 1 - ch);
  photo.style.backgroundImage = `url("assets/img/${R()}/staged.webp")`;
  photo.style.backgroundSize = `${(100 / cw).toFixed(2)}% auto`;
  photo.style.backgroundPosition = `${cw < 1 ? ((u0 / (1 - cw)) * 100).toFixed(2) : 0}% ${ch < 1 ? ((v0 / (1 - ch)) * 100).toFixed(2) : 0}%`;
}
function snap(x, y) {
  if (!lastPlate) return;
  const [u, v] = toImage(lastPlate, x, y);
  const fw = finder.offsetWidth || 220;
  const cw = ((fw * 1.25) / W) * lastPlate.fit[2] / lastPlate.cam[2];
  frameListing(u, v, cw);
  flash.classList.remove("is-on");
  void flash.offsetWidth;
  flash.classList.add("is-on");
  $("[data-listing-note]").textContent = "Listing photo taken";
  if (tall) { finder.style.transform = `translate3d(${x}px, ${y}px, 0)`; finder.classList.add("is-on"); setTimeout(() => finder.classList.remove("is-on"), 700); }
}

/* ---------------------------------------------------------------- scene 3: priced through the year */

const MONTH_NAMES = MONTHS.map((_, i) => new Date(2026, i, 1).toLocaleString("en-GB", { month: "long" }));
const monthsEl = $("[data-months]");
const rateFig = $("[data-rate-figure]");
let rateShown = MONTHS[6].rate, rateFrom = rateShown, rateAt = 0;
function buildMonths() {
  $("[data-months-track]").innerHTML = MONTHS.map((m) => `<span>${esc(m.m)}</span>`).join("");
  $("[data-rate-label]").textContent = SCENES[3].rateLabel;
  $("[data-rate-example]").textContent = EXAMPLE ? COPY.example : "";
  setMonth(live.month, false, true);
  const pick = (e) => {
    const r = $("[data-months-track]").getBoundingClientRect();
    setMonth(clamp(Math.floor(((e.clientX - r.left) / r.width) * 12), 0, 11), true);
  };
  monthsEl.addEventListener("pointerdown", (e) => { monthsEl.setPointerCapture(e.pointerId); pick(e); });
  monthsEl.addEventListener("pointermove", (e) => { if (monthsEl.hasPointerCapture(e.pointerId)) pick(e); });
  monthsEl.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setMonth((live.month + d + 12) % 12, true);
  });
}
function setMonth(m, byHand, instant) {
  if (byHand) live.auto = false;
  live.month = m;
  const s = seasonOf(m);
  if (s !== live.sTo) {
    live.sFrom = live.vmix > 0.5 ? live.sTo : live.sFrom;
    live.sTo = s;
    live.sAt = performance.now();
    live.vmix = instant ? 1 : 0;
    if (instant) live.sFrom = s;
  }
  $$("span", $("[data-months-track]")).forEach((el, k) => el.classList.toggle("is-on", k === m));
  $("[data-months-handle]").style.transform = `translateX(${m * 100}%)`;
  $("[data-rate-month]").textContent = MONTH_NAMES[m];
  rateFrom = rateShown;
  rateAt = performance.now();
  if (instant) { rateShown = rateFrom = MONTHS[m].rate; rateFig.textContent = money(rateShown); }
  monthsEl.setAttribute("aria-valuenow", String(m + 1));
  monthsEl.setAttribute("aria-valuetext", `${MONTH_NAMES[m]}, ${money(MONTHS[m].rate)} ${SCENES[3].rateLabel}${EXAMPLE ? ", an example" : ""}`);
}

/* ---------------------------------------------------------------- scene 4: the guests' messages */

const chat = $("[data-chat]");
let chatTimers = [];
function playChat() {
  stopChat();
  chat.innerHTML = "";
  const msgs = SCENES[4].messages;
  const add = (m) => {
    $(".typing", chat)?.remove();
    chat.insertAdjacentHTML("beforeend", `<div class="msg ${m.from}"><time>${esc(m.time)}</time>${esc(m.text)}</div>`);
    trimChat();
  };
  if (reduce) { msgs.forEach(add); return; }
  let t = 250;
  msgs.forEach((m) => {
    if (m.from === "host") {
      chatTimers.push(setTimeout(() => { $(".typing", chat)?.remove(); chat.insertAdjacentHTML("beforeend", `<div class="msg host typing" aria-hidden="true"><i></i><i></i><i></i></div>`); trimChat(); }, t));
      t += 750;
    }
    chatTimers.push(setTimeout(() => add(m), t));
    t += m.from === "guest" ? 900 : 1200;
  });
}
function trimChat() {
  const max = tall ? 4 : 6;
  const all = $$(".msg", chat);
  all.slice(0, Math.max(0, all.length - max)).forEach((el) => el.remove());
}
function stopChat() { chatTimers.forEach(clearTimeout); chatTimers = []; }

/* ---------------------------------------------------------------- scene 5: the turnover, wiped by hand */

const mask = document.createElement("canvas");
const mctx = mask.getContext("2d", { willReadFrequently: true });
const ring = $("[data-ring]");
const cleanUi = $("[data-ui='turnover']");
const cleanState = $("[data-clean-state]");
const doIt = $("[data-do-it]");
const DONE_AT = 0.42;
let lastCount = 0;
function sizeMask() {
  const art = ART[R()];
  const s = 512 / Math.max(art.w, art.h);
  mask.width = Math.round(art.w * s);
  mask.height = Math.round(art.h * s);
  resetMask();
  stage.useMask(mask);
}
function resetMask() {
  mctx.globalCompositeOperation = "source-over";
  mctx.fillStyle = "#000";
  mctx.fillRect(0, 0, mask.width, mask.height);
  stage.maskChanged();
  live.clean = 0; live.cleanGoal = 0; live.done = false;
  cleanUi.classList.remove("is-done");
  ring.style.setProperty("--p", "0");
  cleanState.textContent = "Wipe away the last stay";
  doIt.textContent = SCENES[5].doIt;
  doIt.disabled = false;
}
function stamp(u, v, r) {
  const x = u * mask.width, y = v * mask.height;
  const gr = mctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, "rgba(255,255,255,0.95)");
  gr.addColorStop(0.55, "rgba(255,255,255,0.75)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  mctx.fillStyle = gr;
  mctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function paint(x0, y0, x1, y1) {
  const pl = lastPlate;
  const rPx = Math.max(48, Math.min(W, H) * 0.1);
  const r = (rPx / W) * (pl.fit[2] / pl.cam[2]) * mask.width;
  const [u0, v0] = toImage(pl, x0, y0), [u1, v1] = toImage(pl, x1, y1);
  const len = Math.hypot((u1 - u0) * mask.width, (v1 - v0) * mask.height);
  const n = Math.max(1, Math.ceil(len / (r * 0.3)));
  for (let k = 1; k <= n; k++) stamp(lerp(u0, u1, k / n), lerp(v0, v1, k / n), r);
  stage.maskChanged();
  const now = performance.now();
  if (now - lastCount > 120) { lastCount = now; countClean(); }
}
function countClean() {
  const d = mctx.getImageData(0, 0, mask.width, mask.height).data;
  let on = 0;
  for (let i = 0; i < d.length; i += 16) if (d[i] > 140) on++;
  const share = on / (d.length / 16);
  const p = clamp(share / DONE_AT);
  ring.style.setProperty("--p", p.toFixed(3));
  if (!live.done) cleanState.textContent = p < 0.05 ? "Wipe away the last stay" : `Cleaning · ${Math.round(p * 100)}%`;
  if (p >= 1) finishClean();
}
function finishClean() {
  if (live.done) return;
  live.done = true;
  live.cleanGoal = 1;
  ring.style.setProperty("--p", "1");
  cleanUi.classList.add("is-done");
  cleanState.textContent = SCENES[5].done;
  doIt.disabled = true;
}
let demoRun = 0;
function cleanForMe() {
  if (live.done || ID[beat] !== "turnover" || moving) return;
  const id = ++demoRun;
  const t0 = performance.now(), dur = reduce ? 10 : 1500;
  let last = null;
  const path = (q) => {
    const rows = 4, row = Math.min(rows - 1, Math.floor(q * rows)), f = q * rows - row;
    const x = row % 2 ? 1 - f : f;
    return [W * lerp(0.12, 0.88, x), H * lerp(0.2, 0.85, (row + f * 0.2) / rows)];
  };
  const tick = (now) => {
    if (id !== demoRun || ID[beat] !== "turnover" || moving) return;
    const q = clamp((now - t0) / dur);
    const pt = path(q);
    if (last) paint(last[0], last[1], pt[0], pt[1]);
    last = pt;
    if (q < 1) requestAnimationFrame(tick);
    else finishClean();
  };
  requestAnimationFrame(tick);
}
doIt.addEventListener("click", cleanForMe);

/* ---------------------------------------------------------------- scene 6: the statement */

const statement = $("[data-statement]");
const TOTAL = STATEMENT.lines.reduce((a, l) => a + l.value, 0);
let stTimers = [];
function buildStatement() {
  statement.innerHTML = `<div class="st-head"><b>${esc(STATEMENT.title)}</b><span>${EXAMPLE ? esc(COPY.example) : ""}</span></div>${STATEMENT.lines.map((l) => `<div class="st-row ${l.kind}"><span>${esc(l.name)}</span><span class="v" data-v="${l.value}">${money(l.value)}</span></div>`).join("")}<div class="st-total"><span>${esc(STATEMENT.total)}</span><b data-total>${money(TOTAL)}</b></div><p class="st-note">${EXAMPLE ? esc(STATEMENT.note) : ""}</p>`;
}
function countTo(el, to, ms) {
  const t0 = performance.now();
  const tick = (now) => {
    const q = clamp((now - t0) / ms);
    el.textContent = money(to * ease(q));
    if (q < 1 && el.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function playStatement() {
  stTimers.forEach(clearTimeout); stTimers = [];
  const rows = $$(".st-row", statement), total = $(".st-total", statement);
  rows.forEach((r) => r.classList.remove("is-in"));
  total.classList.remove("is-in");
  if (reduce) { rows.forEach((r) => r.classList.add("is-in")); total.classList.add("is-in"); return; }
  rows.forEach((r, k) => stTimers.push(setTimeout(() => { r.classList.add("is-in"); const v = $(".v", r); countTo(v, +v.dataset.v, 650); }, 200 + k * 260)));
  stTimers.push(setTimeout(() => { total.classList.add("is-in"); countTo($("[data-total]", statement), TOTAL, 900); }, 200 + rows.length * 260 + 120));
}

/* ---------------------------------------------------------------- scene 7: the free income report */

const quiz = $("[data-quiz]");
const qStepEl = $("[data-quiz-step]");
const qNote = $("[data-quiz-note]");
const answers = {};
let qStep = 0, sent = false;
function quizRender(focus) {
  const steps = QUIZ.steps;
  $("[data-quiz-progress]").innerHTML = [...steps, 0].map((_, k) => `<i class="${k <= qStep ? "is-on" : ""}"></i>`).join("");
  qNote.textContent = "";
  const back = qStep > 0 && !sent ? `<button class="quiz-back" type="button" data-back>${esc(QUIZ.back)}</button>` : "";
  if (sent) {
    qStepEl.innerHTML = `<p class="quiz-done">${esc(STORE.leadUrl ? QUIZ.done : QUIZ.notConnected)}</p>`;
  } else if (qStep < steps.length) {
    const s = steps[qStep];
    if (s.options) {
      qStepEl.innerHTML = `<p class="quiz-ask" id="q-ask">${esc(s.ask)}</p><div class="quiz-options" role="group" aria-labelledby="q-ask">${s.options.map((o) => `<button type="button" data-opt="${esc(o)}" aria-pressed="${answers[s.key] === o}">${esc(o)}</button>`).join("")}</div>${back ? `<div class="quiz-row">${back}</div>` : ""}`;
    } else {
      qStepEl.innerHTML = `<p class="quiz-ask" id="q-ask">${esc(s.ask)}</p><label><span class="sr">${esc(s.ask)}</span><input type="text" name="${s.key}" placeholder="${esc(s.input)}" autocomplete="postal-code" value="${esc(answers[s.key] || "")}"></label><div class="quiz-row">${back}<button class="btn btn-ink" type="submit">Next</button></div>`;
    }
  } else {
    qStepEl.innerHTML = `<p class="quiz-ask">${esc(QUIZ.details)}</p><label>${esc(QUIZ.name)}<input type="text" name="name" autocomplete="name" required></label><label>${esc(QUIZ.email)}<input type="email" name="email" autocomplete="email" required></label><label>${esc(QUIZ.phone)}<input type="tel" name="phone" autocomplete="tel"></label><label class="check"><input type="checkbox" name="updates"><span>${esc(QUIZ.consent)}</span></label><div class="quiz-row">${back}<button class="btn btn-gold" type="submit">${esc(QUIZ.send)}</button></div>`;
  }
  if (focus) { const f = $("button[data-opt], input", qStepEl); if (f) f.focus({ preventScroll: true }); }
}
quiz.addEventListener("click", (e) => {
  const opt = e.target.closest("[data-opt]");
  if (opt) { answers[QUIZ.steps[qStep].key] = opt.dataset.opt; qStep++; quizRender(true); return; }
  if (e.target.closest("[data-back]")) { qStep = Math.max(0, qStep - 1); quizRender(true); }
});
quiz.addEventListener("submit", async (e) => {
  e.preventDefault();
  const steps = QUIZ.steps;
  if (qStep < steps.length) {
    const s = steps[qStep], v = quiz.elements[s.key]?.value.trim();
    if (!v) { qNote.textContent = "Please add a town or postcode."; return; }
    answers[s.key] = v; qStep++; quizRender(true);
    return;
  }
  const name = quiz.elements.name.value.trim(), email = quiz.elements.email.value.trim();
  if (!name) { qNote.textContent = "Please add your name."; quiz.elements.name.focus(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { qNote.textContent = "Please add an email address we can reply to."; quiz.elements.email.focus(); return; }
  const body = { ...answers, name, email, phone: quiz.elements.phone.value.trim(), updates: quiz.elements.updates.checked };
  if (STORE.leadUrl) {
    qNote.textContent = "Sending";
    try {
      const r = await fetch(STORE.leadUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(String(r.status));
    } catch {
      qNote.textContent = "That did not send. Please try again in a moment.";
      return;
    }
  }
  sent = true;
  quizRender(false);
  qNote.textContent = "";
});

/* ---------------------------------------------------------------- arriving at and leaving a scene */

function enter(i) {
  const id = ID[i];
  if (id === "door") setTimeout(() => { if (beat === 0 && !moving && !seeking) hint.classList.add("is-on"); }, 1800);
  if (id === "pricing") { live.auto = !reduce && live.auto; live.nextAuto = performance.now() + 1400; }
  if (id === "guests") playChat();
  if (id === "report") playStatement();
}
function leave(i) {
  const id = ID[i];
  if (id === "long-let") openPin(-1);
  if (id === "staged") finder.classList.remove("is-on");
  if (id === "guests") stopChat();
  if (id === "turnover") demoRun++;
}

/* ---------------------------------------------------------------- the frame */

let lastNow = 0;
function tick(now) {
  const dt = Math.min(64, now - (lastNow || now));
  lastNow = now;
  // The pointer, eased.
  const k = 1 - Math.exp(-dt / 160);
  if (!live.over) { live.tx = lerp(live.tx, 0.5, 1 - Math.exp(-dt / 1200)); live.ty = lerp(live.ty, 0.5, 1 - Math.exp(-dt / 1200)); }
  live.px += (live.tx - live.px) * k;
  live.py += (live.ty - live.py) * k;
  // The key swings on its ring: a spring, pushed by the pointer passing and by a breath of air.
  const K = live.key, s = dt / 1000;
  if (!reduce) {
    const vx = (live.tx - K.lastTx) / Math.max(s, 0.008);
    K.lastTx = live.tx;
    K.w += (-K.a * 22 - K.w * 1.15 + Math.sin(now * 0.0011) * 0.12) * s - clamp(vx, -6, 6) * 0.05;
    K.a = clamp(K.a + K.w * s, -0.6, 0.6);
  }
  // The pin's spotlight.
  live.spot = lerp(live.spot, live.pin >= 0 ? 1 : 0, 1 - Math.exp(-dt / 180));
  // The seasons behind the glass.
  live.vmix = Math.min(1, live.vmix + dt / 900);
  if (ID[beat] === "pricing" && !moving && live.auto && now >= live.nextAuto) { live.nextAuto = now + 1500; setMonth((live.month + 1) % 12, false); }
  // The rate counts to the month's.
  const rq = clamp((now - rateAt) / 420);
  const to = MONTHS[live.month].rate;
  if (rateShown !== to || rq < 1) { rateShown = Math.round(lerp(rateFrom, to, ease(rq))); rateFig.textContent = money(rateShown); }
  // The clean, finishing.
  live.clean = lerp(live.clean, live.cleanGoal, 1 - Math.exp(-dt / 260));
}
function frame(now) {
  requestAnimationFrame(frame);
  if (seeking) return;
  tick(now);
  let s = { rest: beat };
  if (moving && move) {
    const p = clamp((now - move.start) / move.dur);
    if (!move.copied && p >= 0.64) { move.copied = true; copyOn(move.to); }
    s = { from: move.from, to: move.to, kind: move.kind, p };
    if (p >= 1) { land(); s = { rest: beat }; }
  }
  if (scrollY > H * 1.1) return;
  render(s);
}

/* ---------------------------------------------------------------- size */

function layout() {
  W = film.clientWidth || innerWidth;
  H = film.clientHeight || innerHeight;
  BAR = bar.offsetHeight || 76;
  const wasTall = tall;
  tall = W / H < 0.8;
  const dpr = Math.min(devicePixelRatio || 1, W * H > 900000 ? 1.5 : 2);
  stage.size(W, H, dpr);
  const keyArt = ART.key;
  keyEl.style.transformOrigin = `${(keyArt.hang[0] * 100).toFixed(2)}% ${(keyArt.hang[1] * 100).toFixed(2)}%`;
  return wasTall !== tall;
}
let resizeT = 0;
addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    const changed = layout();
    if (changed) {
      sizeMask();
      buildListing();
      Promise.all([...firstSet(), ...roomSet()].map(need)).then(() => render({ rest: beat }));
    }
    render({ rest: beat });
  }, 120);
});

/* ---------------------------------------------------------------- the gallery card's film */

// Ten seconds: the door, the key turning it, the long let with a pin open, the wipe to the staged room, the year
// passing behind the glass, and back through a wash of cream to the door as it began, so the card loops.
const SEEK_T = 10;
const CARD = [
  { a: 0, b: 1.3, rest: 0 },
  { a: 1.3, b: 3.7, from: 0 },
  { a: 3.7, b: 4.8, rest: 1, pin: 0 },
  { a: 4.8, b: 6.1, from: 1 },
  { a: 6.1, b: 6.7, rest: 2 },
  { a: 6.7, b: 8.0, from: 2 },
  { a: 8.0, b: 9.0, rest: 3, months: true },
  { a: 9.0, b: 10, back: true },
];
function seekState(T) {
  // The pointer drifts along a slow figure of eight, and the key swings in time with the loop.
  live.px = 0.5 + 0.12 * Math.sin((T / SEEK_T) * Math.PI * 2);
  live.py = 0.5 + 0.06 * Math.sin((T / SEEK_T) * Math.PI * 4);
  live.key.a = 0.09 * Math.sin((T / 2.5) * Math.PI * 2);
  live.over = false;
}
function seekCopy(i, o) {
  setCopy(i);
  panel.classList.remove("is-on");
  panel.style.setProperty("--show", o.toFixed(3));
}
window.__seek = async (q) => {
  seeking = true;
  film.classList.add("is-seeking");
  root.classList.remove("film-lock");
  await loadAll();
  if (document.fonts) await document.fonts.ready;
  film.classList.add("is-ready");
  document.body.classList.add("canvas-ready");
  const Tm = clamp(q) * SEEK_T;
  const sg = CARD.find((c) => Tm >= c.a && Tm < c.b) || CARD[0];
  const u = clamp((Tm - sg.a) / (sg.b - sg.a));
  seekState(Tm);
  hint.classList.remove("is-on");
  if (sg.rest != null) {
    film.dataset.scene = ID[sg.rest];
    film.classList.add("is-landed");
    seekCopy(sg.rest, 1);
    openPin(sg.pin != null ? sg.pin : -1);
    live.spot = sg.pin != null ? smooth(clamp(u * 3)) : 0;
    if (sg.months) {
      // June to December in a second: the seasons turn behind the glass as the rate follows.
      const pos = 5 + u * 6.99;
      const m = Math.min(11, Math.floor(pos));
      setMonth(m, false, true);
      const s0 = seasonOf(Math.min(11, Math.max(5, Math.floor(pos - 0.5))));
      live.sFrom = s0; live.sTo = seasonOf(m); live.vmix = s0 === live.sTo ? 1 : clamp((pos - Math.floor(pos)) * 2);
    } else if (sg.rest === 3) { setMonth(5, false, true); }
    render({ rest: sg.rest });
    return;
  }
  film.classList.remove("is-landed");
  openPin(-1);
  live.spot = 0;
  if (sg.back) {
    // Through cream from the year behind the glass to the closed door, where the card began.
    setMonth(11, false, true);
    const out = u < 0.5;
    const i = out ? 3 : 0;
    film.dataset.scene = ID[i];
    seekCopy(i, out ? 1 - smooth(u * 3) : smooth(clamp((u - 0.62) / 0.38)));
    render({ from: 3, to: 0, kind: "jump", p: u });
    return;
  }
  const from = sg.from, to = from + 1;
  if (from === 2) setMonth(5, false, true);
  film.dataset.scene = ID[u < 0.5 ? from : to];
  seekCopy(u < 0.5 ? from : to, u < 0.5 ? 1 - smooth(clamp(u * 3.5)) : smooth(clamp((u - 0.68) / 0.32)));
  render({ from, to, kind: "step", p: u });
};
window.__seek.seconds = SEEK_T;
window.__seek.acts = 1;
window.__seek.fps = 30;
window.__poster = async () => {
  seeking = true;
  film.classList.add("is-seeking");
  await loadAll();
  if (document.fonts) await document.fonts.ready;
  film.classList.add("is-ready", "is-landed");
  film.dataset.scene = "door";
  seekState(0.4);
  live.key.a = 0.07;
  seekCopy(0, 1);
  hint.classList.remove("is-on");
  render({ rest: 0 });
  document.body.classList.add("canvas-ready");
};

/* ---------------------------------------------------------------- below the film */

function rise() {
  const groups = [".sec-title", ".steps li", ".services-pic", ".service-list li", ".fit-cols > div", ".review-slots > div", ".faq details", ".cta-title", ".cta-actions"];
  const els = [];
  for (const sel of groups) $$(sel).forEach((el, k) => { el.classList.add("rise"); el.style.setProperty("--i", String(k % 6)); els.push(el); });
  if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-in")); return; }
  const io = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}

/* ---------------------------------------------------------------- start */

buildWords();
layout();
buildPins();
buildListing();
buildMonths();
buildStatement();
quizRender(false);
rise();
sizeMask();
film.dataset.scene = ID[0];
dots(0);
copyOn(0);
// The key is placed and shown at once, over the door's own picture, so the first screen is whole before WebGL starts.
drawKey(keyHome());
film.classList.add("key-on");
// A visit that lands on a part of the page (a link to #how) starts below the film.
if (location.hash && location.hash !== "#top" && location.hash !== "#offer") root.classList.remove("film-lock");
Promise.all(firstSet().map(need)).then(async () => {
  if (document.fonts) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  render({ rest: 0 });
  film.classList.add("is-ready", "is-landed");
  enter(0);
  settledAt = performance.now();
  requestAnimationFrame(() => document.body.classList.add("canvas-ready"));
  requestAnimationFrame(frame);
  // The rest of the flat comes after the door, in the order it is seen.
  for (const k of roomSet()) await need(k);
  if (location.hash === "#offer") go(LAST);
});
