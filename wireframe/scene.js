// What the slats do: one pose per section, blended by scroll, plus the opening and the project flip.
// Every pose is read from the layout, so the same code serves any screen size.
import { Euler, Quaternion, Vector3 } from 'three';
import { createBars } from './bars.js';

const S = 17; // x y z | quat | w h d | slopeTop slopeBottom | r g b | photo | flip
const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const IDLE = new Quaternion();
const FALLEN = new Quaternion();
const GATE_VIEW = new Quaternion().setFromEuler(new Euler(0.42, -0.66, 0));
const euler = (x, y, z) => new Quaternion().setFromEuler(new Euler(x, y, z));
const TILT = euler(0, 0.05, 0);
const STAND = euler(0, -0.5, 0);
const RAIL = GATE_VIEW.clone().multiply(euler(0, 0, PI / 2)); // a slat lying down along the track
const spin = new Quaternion(); const own = new Quaternion(); const UP = new Vector3(0, 1, 0); const v3 = new Vector3();

// The logo cut into columns: per column, its inked runs with the slope of each end.
function sliceLogo(paths, [vx, vy, vw, vh], cols) {
  const k = 4, c = document.createElement('canvas');
  c.width = vw * k; c.height = vh * k;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(k, k); g.translate(-vx, -vy);
  paths.forEach((d) => g.fill(new Path2D(d)));
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const runs = (x) => {
    const out = []; let from = -1;
    for (let y = 0; y <= c.height; y++) {
      const on = y < c.height && px[(y * c.width + x) * 4 + 3] > 127;
      if (on && from < 0) from = y;
      if (!on && from >= 0) { if (y - from > 6) out.push([from / k, y / k]); from = -1; }
    }
    return out;
  };
  const pitch = vw / cols, at = (u) => clamp(Math.round(u * k), 0, c.width - 1);
  return Array.from({ length: cols }, (_, i) => {
    const L = runs(at(i * pitch + 0.5)), R = runs(at((i + 1) * pitch - 0.5));
    return runs(at((i + 0.5) * pitch)).map(([y0, y1]) => {
      const hit = (list) => list.find(([p, q]) => p < y1 && q > y0) || [y0, y1];
      const [l0, l1] = hit(L), [r0, r1] = hit(R), lim = pitch * 1.4;
      return { y0, y1, s0: clamp(l0 - r0, -lim, lim), s1: clamp(l1 - r1, -lim, lim) };
    }).sort((p, q) => (q.y1 - q.y0) - (p.y1 - p.y0));
  });
}

export function createScene({ canvas, count, logo, cells, layout, jobOf, colors, onIntro, reduced }) {
  const N = count, O = N - 1, M = N - 1; // O is the orange slat; M slats carry the pictures
  const columns = sliceLogo(logo.paths, logo.view, N);
  // A column with two runs of ink needs a second piece. It hides inside its parent everywhere but in the logo.
  const extra = columns.flatMap((runs, i) => runs.slice(1).map((r) => ({ parent: i, r })));
  const T = N + extra.length;
  const parent = (i) => (i < N ? i : extra[i - N].parent);
  const bars = createBars(canvas, T, cells);

  let W = 1, H = 1, C = colors(), L = null;
  bars.edge(C.muted);

  const put = (out, i, x, y, z, q, w, h, d, col, photo = 0, flip = 0, s0 = 0, s1 = 0) => {
    out.set([x, y, z, q.x, q.y, q.z, q.w, w, h, d, s0, s1, col[0], col[1], col[2], photo, flip], i * S);
  };
  const X = (x) => x - W / 2, Y = (y) => H / 2 - y;

  /* ---------- live state ---------- */
  let sNow = 0, sTo = 0, want = 0, wantAt = 0, project = 0, activeJob = 0, hot = 0, hotTo = 0;
  let px = -9999, py = -9999, pxTo = -9999, pyTo = -9999, pointer = 0, pointerTo = 0, speed = 0, lastY = window.scrollY;
  let fall = 0, markY = null, markH = 0;
  const raise = new Float32Array(N), flips = new Int16Array(N), flipAt = new Float64Array(N).fill(-1e9);
  const have = new Int16Array(N), prev = new Int16Array(N);
  const FLIP = reduced ? 1 : 520;

  /* ---------- poses, one per section ---------- */
  const seed = (out, f) => { // the opening: a row of ticks filling up, the orange one leading
    const p = 7, x0 = -((M - 1) * p) / 2, done = f * M;
    for (let i = 0; i < T; i++) {
      const k = parent(i), on = clamp(done - k);
      if (k === O && i < N) put(out, i, x0 + Math.min(done, M) * p, 0, 2, IDLE, 3, 34, 3, C.accent);
      else put(out, i, x0 + Math.min(k, M - 1) * p, 0, 0, IDLE, 3 * on, 16 * on, 2, C.ink);
    }
  };

  const mark = (out) => {
    const k = Math.min(W * 0.52, 380) / logo.view[2], p = (logo.view[2] / N) * k, h = logo.view[3] * k;
    for (let i = 0; i < T; i++) {
      const c = parent(i), r = i < N ? columns[c][0] : extra[i - N].r;
      const x = (c + 0.5) * p - (p * N) / 2;
      if (!r) { put(out, i, x, 0, 0, IDLE, 0, 0, 0, C.ink); continue; }
      put(out, i, x, h / 2 - ((r.y0 + r.y1) / 2) * k, 0, IDLE, p * 0.8, (r.y1 - r.y0) * k, 6, i === O ? C.accent : C.ink, 0, 0, r.s0 * k, r.s1 * k);
    }
  };

  const picture = (out, i, r, flip, fill, q, gap) => {
    const p = (r.width - gap) / M;
    put(out, i, X(r.left) + (parent(i) + 0.5) * p, Y(r.top + r.height / 2), 0, q, p * fill, r.height, 3, C.ink, 1, flip);
  };

  const POSES = [
    function portrait(out, i, k) {
      const r = L.portrait;
      if (k === O) return put(out, i, X(r.right) - 3, Y(r.top + r.height / 2), 0, IDLE, 6, r.height, 6, C.accent, 0, PI);
      return picture(out, i, r, PI, 0.975, TILT, 18);
    },
    function months(out, i, k) {
      const r = L.months, p = r.width / N, job = jobOf[k], up = raise[k];
      const h = k === O ? r.height * 0.56 : mix(r.height * (job < 0 ? 0.12 : 0.56), r.height, up);
      const col = k === O ? C.accent : [0, 1, 2].map((n) => mix(C.ink[n], C.field[n], up));
      put(out, i, X(r.left) + (k + 0.5) * p, Y(r.bottom) + h / 2, 0, STAND, Math.max(3, p * 0.5), h, Math.max(3, p * 0.34), col, 0, 2 * PI);
    },
    function gates(out, i, k) {
      const r = L.gates, per = Math.floor((M - 2) / 3), size = Math.min(r.width * 0.34, r.height * 0.5);
      const gh = size * 1.05, gw = size * 1.05, step = size * 0.98, g = L.gate;
      const at = (x, y, z) => { v3.set(x, y, z).applyQuaternion(GATE_VIEW); return [X(r.left + r.width / 2) + v3.x, Y(r.top + r.height / 2) + v3.y, v3.z]; };
      if (k === O) { // the release, sliding along the rails
        const [x, y, z] = at(mix(-step * 1.75, step * 1.75, g), -gh * 0.12, 0);
        return put(out, i, x, y, z, GATE_VIEW, gw * 0.13, gh * 0.72, gw * 0.13, C.accent, 0, 2 * PI);
      }
      if (k >= per * 3) { // whatever is left over becomes the rails
        const [x, y, z] = at(0, -gh * 0.52, (k % 2 ? 1 : -1) * gw * 0.5);
        return put(out, i, x, y, z, RAIL, 3, step * 3.9, 3, C.ink, 0, 2 * PI);
      }
      const gate = Math.floor(k / per), n = k % per, p = gw / per;
      const near = mix(-step * 1.75, step * 1.75, g) - (gate - 1) * step;
      const middle = Math.abs(n - (per - 1) / 2) / per; // the slats in the middle open first
      const open = smooth(-step * 0.62 + middle * step * 0.36, -step * 0.18 + middle * step * 0.36, near);
      const [x, y, z] = at((gate - 1) * step, 0, (n - (per - 1) / 2) * p);
      own.setFromAxisAngle(UP, (1 - open) * PI / 2).premultiply(GATE_VIEW);
      return put(out, i, x, y, z, own, p * 0.92, gh, 2.5, C.ink, 0, 2 * PI);
    },
    function screen(out, i, k) {
      if (k === O) {
        const r = L.title;
        return put(out, i, X(r.left) - L.markGap, Y((markY ?? r.top) - window.scrollY + markH / 2), 1, IDLE, 4, markH * 0.82, 4, C.accent, 0, 3 * PI);
      }
      const half = flipT(k) < 0.5; // where the picture moves (phones), a slat changes place while it is edge-on
      return picture(out, i, L.screen(half ? prev[k] : have[k]), 3 * PI, 1, IDLE, 0);
    },
    function line(out, i, k) { // one unbroken line, except for the piece that comes loose
      const r = L.line, u = r.width / (N + 2), loose = Math.floor(N * 0.62), y = Y(r.top + r.height / 2);
      if (k === O) {
        const w = u * 3, a = -fall * 0.62;
        FALLEN.setFromEuler(new Euler(0, 0, a));
        const x = X(r.left) + loose * u;
        return put(out, i, x + (Math.cos(a) * w) / 2, y + (Math.sin(a) * w) / 2, 1, FALLEN, w, 3 + fall * 2, 3, C.accent, 0, 4 * PI);
      }
      const n = k < loose ? k : k + 3;
      return put(out, i, X(r.left) + (n + 0.5) * u, y, 0, IDLE, u + 0.6, 3, 3, C.ink, 0, 4 * PI);
    },
    function wall(out, i, k) { // the blind closes: the last section is made of the slats themselves
      if (k === O) {
        const r = L.email, h = mix(4, r.height, hot);
        return put(out, i, X(r.left + r.width / 2), Y(mix(r.bottom + 2, r.top + r.height / 2, hot)), 6, IDLE, r.width, h, 2, C.accent, 0, 4 * PI);
      }
      const r = L.wall, p = W / M;
      return put(out, i, X(0) + (k + 0.5) * p, Y(r.top + r.height / 2), -1, IDLE, p + 1.2, r.height + 4, 2, C.ink, 0, 4 * PI);
    },
  ];
  // Pointer strength per section: only the pictures part under the hand. The wall stays shut, it carries text.
  const TOUCH = [0.85, 0, 0, 0.7, 0, 0];

  const flipT = (k) => clamp((performance.now() - flipAt[k]) / FLIP);

  function blend(a, b, i, t, out) {
    const o = i * S;
    if (t <= 0 || t >= 1) { for (let n = 0; n < S; n++) out[o + n] = (t <= 0 ? a : b)[o + n]; return; }
    for (let n = 0; n < S; n++) out[o + n] = mix(a[o + n], b[o + n], t);
    let dot = 0;
    for (let n = 3; n < 7; n++) dot += a[o + n] * b[o + n];
    let len = 0;
    for (let n = 3; n < 7; n++) { out[o + n] = mix(a[o + n], dot < 0 ? -b[o + n] : b[o + n], t); len += out[o + n] ** 2; }
    len = Math.sqrt(len) || 1;
    for (let n = 3; n < 7; n++) out[o + n] /= len;
    out[o + 15] = mix(a[o + 15], b[o + 15], smooth(0.46, 0.54, t)); // pictures swap in while the slat is edge-on
  }

  const A = new Float32Array(T * S), B = new Float32Array(T * S), pose = new Float32Array(T * S), last = new Float32Array(T * S);
  const fromSeed = new Float32Array(T * S), fromMark = new Float32Array(T * S);

  // Slats leave one after another. The wall closes outward from where the line broke; the rest run left to right.
  const delay = (k, seg) => (seg === 4 ? Math.abs((k === O ? 0.62 * N : k) / N - 0.62) * 1.3 : (k === O ? 0.5 : k / N));
  const staged = (p, d, spread = 0.55) => ease(clamp(p * (1 + spread) - spread * d));

  function scrollPose(out) {
    const seg = clamp(Math.floor(sNow), 0, POSES.length - 2), p = sNow - seg;
    for (let i = 0; i < T; i++) {
      const k = parent(i), t = staged(p, delay(k, seg));
      if (t < 1) POSES[seg](A, i, k);
      if (t > 0) POSES[seg + 1](B, i, k);
      blend(A, B, i, t, out);
      if (t <= 0 || t >= 1) continue;
      if (k !== O) detour(out, i * S, seg, t);
      else if (seg === 4) underline(out, i, t);
    }
  }

  // Moves that cross live text on a straight path take a thinner one.
  const THIN = [0.86, 0.9, 0, 0.9, 0];
  function detour(out, o, seg, t) {
    out[o + 8] *= 1 - THIN[seg] * Math.sin(PI * t) ** 0.7; // shrink, travel, stand up again
    if (seg === 3) { // screen to line: drop beside the sentence, then slide in underneath it
      out[o] = mix(A[o], B[o], ease(clamp((t - 0.4) / 0.6))); out[o + 1] = mix(A[o + 1], B[o + 1], ease(clamp(t / 0.6)));
    }
    if (seg === 4) { // line to wall: the line sinks as a hairline, then the blind unrolls downward from it
      const sink = ease(clamp(t / 0.5)), roll = ease(clamp((t - 0.45) / 0.55));
      const top = mix(A[o + 1], B[o + 1] + B[o + 8] / 2, sink), h = mix(3, B[o + 8], roll);
      out[o] = mix(A[o], B[o], sink); out[o + 7] = mix(A[o + 7], B[o + 7], sink);
      out[o + 8] = h; out[o + 1] = top - h / 2;
    }
  }

  // The loose piece flies to the start of the address first, then draws the underline from there.
  function underline(out, i, t) {
    const o = i * S, fly = clamp(t / 0.6), from = A[o + 7], w = mix(from, B[o + 7], ease(clamp((t - 0.6) / 0.4)));
    blend(A, B, i, fly, out);
    out[o] = mix(A[o], B[o] - B[o + 7] / 2 + from / 2, fly) + (w - from) / 2; out[o + 7] = w;
  }

  /* ---------- opening ---------- */
  const intro = { on: !reduced, t: 0, rate: 1, loaded: 0, shown: 0, told: false };
  const T_MARK = 560, T_HOLD = 340, T_OPEN = 1200;

  /* ---------- frame ---------- */
  let raf = 0, still = 0, then = 0;
  const wake = () => { still = 0; if (!raf) { then = performance.now(); raf = requestAnimationFrame(frame); } };

  function frame(now) {
    const dt = Math.min(48, Math.max(1, now - then)); then = now;
    const follow = (rate) => (reduced ? 1 : 1 - Math.exp((-dt / 1000) * rate));
    L = layout(project, sNow);

    sTo = L.tops.reduce((s, top) => s + clamp((0.92 * H - top) / (0.62 * H)), 0);
    if (reduced) sTo = Math.round(sTo);
    sNow += (sTo - sNow) * follow(9);
    if (Math.abs(sTo - sNow) < 0.0004) sNow = sTo;

    const dy = window.scrollY - lastY; lastY = window.scrollY;
    speed += ((reduced ? 0 : clamp(dy / dt, -4, 4)) - speed) * follow(7);
    px += (pxTo - px) * follow(16); py += (pyTo - py) * follow(16);
    pointer += (pointerTo - pointer) * follow(8);
    hot += (hotTo - hot) * follow(11);
    fall += (L.fall - fall) * follow(6);
    const ty = L.title.top + window.scrollY;
    markY = markY === null ? ty : markY + (ty - markY) * follow(12);
    markH = mix(markH || L.title.height, L.title.height, follow(12));
    for (let k = 0; k < N; k++) raise[k] += ((k < O && jobOf[k] === activeJob ? 1 : 0) - raise[k]) * follow(9);

    // Project flips: each slat turns once it is free, so a fast scroll skips pictures instead of queueing them.
    const showing = sNow > 2.3 && sNow < 3.7;
    for (let k = 0; k < M; k++) {
      if (flipAt[k] > 0 && flipT(k) >= 1) { flips[k]++; prev[k] = have[k]; flipAt[k] = -1e9; }
      if (have[k] !== want && flipAt[k] < 0) {
        if (!showing || reduced) { have[k] = want; prev[k] = want; }
        else if (now - wantAt > k * 9) { have[k] = want; flipAt[k] = now; }
      }
    }

    scrollPose(pose);

    if (intro.on) {
      intro.shown += (intro.loaded - intro.shown) * (1 - Math.exp((-dt / 1000) * 12 * intro.rate));
      seed(fromSeed, intro.shown > 0.985 ? 1 : intro.shown);
      mark(fromMark);
      if (intro.shown > 0.985) intro.t += dt * intro.rate;
      const a = intro.t / T_MARK, b = (intro.t - T_MARK - T_HOLD) / T_OPEN;
      if (b > 0.36 && !intro.told) { intro.told = true; onIntro('open'); }
      for (let i = 0; i < T; i++) {
        const k = parent(i), tb = staged(clamp(b), 1 - k / N, 0.7);
        if (tb <= 0) blend(fromSeed, fromMark, i, staged(clamp(a), k / N, 0.8), pose);
        else { A.set(pose.subarray(i * S, i * S + S), i * S); blend(fromMark, A, i, tb, pose); }
      }
      if (b >= 1) { intro.on = false; onIntro('done'); }
    }

    write();
    bars.draw();

    let moved = intro.on ? 1 : 0;
    for (let n = 0; n < pose.length && !moved; n++) if (Math.abs(pose[n] - last[n]) > 0.002) moved = 1;
    if (Math.abs(pointer * (px - pxTo)) > 0.3 || Math.abs(pointer - pointerTo) > 0.004 || Math.abs(speed) > 0.004) moved = 1;
    for (let k = 0; k < M && !moved; k++) if (flipAt[k] > 0 || have[k] !== want) moved = 1;
    last.set(pose);
    still = moved ? 0 : still + 1;
    raf = still < 4 ? requestAnimationFrame(frame) : 0; // nothing moves, nothing renders
  }

  function write() {
    const { pos, quat, size, slope, tint, face } = bars.a;
    const touch = mix(TOUCH[Math.floor(sNow)], TOUCH[Math.min(5, Math.ceil(sNow))], sNow % 1) * (intro.on ? 0 : 1);
    const wx = px - W / 2, wy = H / 2 - py;
    for (let i = 0; i < T; i++) {
      const o = i * S, k = parent(i), t = k === O ? 1 : flipT(k);
      const turning = k !== O && flipAt[k] > 0;
      let turn = pose[o + 16] + (flips[k] + (turning ? ease(t) : 0)) * PI;
      if (k !== O && touch > 0) {
        const dx = pose[o] - wx, inY = smooth(pose[o + 8] / 2 + 40, pose[o + 8] / 2 - 10, Math.abs(wy - pose[o + 1]));
        turn += touch * pointer * inY * Math.exp(-((dx / 58) ** 2)) * (dx < 0 ? 1 : -1) * Math.min(1, Math.abs(dx) / 14 + 0.25);
        turn += touch * speed * 0.16;
      }
      pos.array.set(pose.subarray(o, o + 3), i * 3);
      own.set(pose[o + 3], pose[o + 4], pose[o + 5], pose[o + 6]).multiply(spin.setFromAxisAngle(UP, turn));
      quat.array.set([own.x, own.y, own.z, own.w], i * 4);
      size.array.set(pose.subarray(o + 7, o + 10), i * 3);
      slope.array.set(pose.subarray(o + 10, o + 12), i * 2);
      tint.array.set(pose.subarray(o + 12, o + 16), i * 4);
      // Which picture sits on which side. The portrait is cell 0, projects follow.
      const odd = (flips[k] + 1) % 2 === 1, now = sNow < 1.5 ? 0 : (turning ? prev[k] : have[k]) + 1, next = sNow < 1.5 ? 0 : have[k] + 1;
      face.array.set([odd ? next : now, odd ? now : next, k / M, 1 / M], i * 4);
    }
  }

  const resize = () => { W = canvas.clientWidth; H = canvas.clientHeight; bars.resize(W, H); wake(); };
  resize();

  const hurry = () => { if (intro.on) intro.rate = 4; };
  const on = (t, e, f) => t.addEventListener(e, f, { passive: true });
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => on(window, e, hurry));
  on(window, 'scroll', wake);
  on(window, 'resize', resize);
  if (!reduced && matchMedia('(hover: hover)').matches) {
    on(window, 'pointermove', (e) => { if (pointer < 0.02) { px = e.clientX; py = e.clientY; } pxTo = e.clientX; pyTo = e.clientY; pointerTo = 1; wake(); });
    on(document.documentElement, 'pointerleave', () => { pointerTo = 0; wake(); });
  }

  return {
    wake,
    loaded(f) { intro.loaded = f; wake(); },
    recolor() { C = colors(); bars.edge(C.muted); cells.forEach((_, i) => bars.refresh(i)); wake(); },
    refresh(i) { bars.refresh(i); wake(); },
    show(i) { if (i === project) return; project = i; want = i; wantAt = performance.now(); wake(); },
    job(i) { if (i !== activeJob) { activeJob = i; wake(); } },
    highlight(v) { hotTo = v; wake(); },
    get state() { return { s: sNow, intro: intro.on, running: !!raf, total: T }; },
  };
}
