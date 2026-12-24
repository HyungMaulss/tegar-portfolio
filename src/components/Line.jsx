import { useEffect, useRef } from 'react';
import { SIGN, SIGN_BOX, smooth, depth, indexAt, curl, untangle } from '../lib/line';

// One line for the whole page. It starts as a scribble (the splash), untangles into the signature on the portrait,
// and its tail runs on through every section as the reader scrolls. Sections mark where it goes with data-line="...".
// The canvas sits in the page, not on the screen, so it scrolls with the text it follows.

const PAD = 260; // canvas drawn above and below the screen
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function plan(page, W) {
    const top = page.getBoundingClientRect().top;
    const box = (r) => ({ l: r.left, r: r.right, t: r.top - top, b: r.bottom - top, w: r.width, h: r.height });
    const all = (name) => [...page.querySelectorAll(`[data-line="${name}"]`)];
    const boxes = (name) => all(name).map((el) => box(el.getBoundingClientRect()));
    const lastLine = (name) => box([...all(name)[0].getClientRects()].at(-1));

    const [sign] = boxes('sign'), facts = boxes('fact'), jobs = boxes('job'), [stage] = boxes('stage'), [test] = boxes('test');
    const shots = boxes('shot'), [suites] = boxes('suites'), [head] = boxes('head'), under = lastLine('under'), [aside] = boxes('aside');
    const mail = lastLine('mail'), [close] = boxes('close');
    const wide = W >= 960, L = 11, R = W - 11; // the two margins a phone leaves free
    const sway = (x, from, to, by) => { // a loose vertical run
        const n = Math.max(1, Math.round((to - from) / 260));
        return Array.from({ length: n + 1 }, (_, i) => [x + (i % 2 ? by : -by), from + ((to - from) * i) / n]);
    };

    const p = SIGN.map(([x, y]) => [sign.l + (x / SIGN_BOX[0]) * sign.w, sign.t + (y / SIGN_BOX[1]) * sign.h]);
    const lane = jobs[0].l + (wide ? 26 : 10);

    if (wide) {
        const gap = (facts[1].r + facts[2].l) / 2;
        p.push([sign.r + 34, sign.t + sign.h * 0.42], [sign.r + 44, sign.t + sign.h * 0.8], [sign.r - 40, sign.b + 30], [gap + 90, facts[0].t - 70], [gap, facts[0].t + 10], [gap - 6, facts[0].b + 20]);
    } else {
        p.push([Math.min(R - 6, sign.r + 14), sign.t + sign.h * 0.5], [R - 4, sign.b + 20], [R, facts[0].t], ...sway(R - 1, facts[0].t + 80, jobs[0].t - 130, 3), [R - 30, jobs[0].t - 58], [lane + 70, jobs[0].t - 44]);
    }

    jobs.forEach((j, i) => {
        p.push(...curl(lane, j.t + 38, wide ? 13 : 9));
        if (i < jobs.length - 1) p.push([lane + (i % 2 ? 7 : -7), (j.t + 90 + jobs[i + 1].t) / 2]);
    });
    const end = jobs.at(-1).b;
    if (wide) p.push([lane - 4, end - 20], [lane - 60, end + 70], [stage.l + stage.w * 0.14, test.t - 10], [stage.l + 34, (test.t + stage.t) / 2]);
    else p.push([lane - 2, end - 70], [L + 1, end + 40], ...sway(L, end + 130, stage.t - 20, 2));

    const stageAt = p.length;
    p.push([stage.l - 13, stage.t + stage.h * 0.16], [stage.l - 11, stage.t + stage.h * 0.4], ...untangle(stage));
    const stageEnd = p.length;

    if (wide) {
        const [a, b, , d] = shots, mid = (b.r + shots[2].l) / 2;
        p.push([stage.r + 20, stage.t + stage.h * 0.62], [stage.r + 18, stage.b + 120], [a.r - 90, a.t + 30], [a.l + a.w * 0.55, a.b - 30], [mid + 60, a.b + 30]);
        p.push([mid, b.t + 10], [mid + 9, b.b], [mid - 9, d.t], [mid, d.b], [suites.l - 34, suites.t + 10], ...sway(suites.l - 38, suites.t + 120, suites.b, 7));
        p.push([head.l + head.w * 0.3, (suites.b + head.t) / 2], [head.l - 20, head.t - 10], [head.l - 28, (head.t + under.t) / 2], [under.l - 16, under.b - 6]);
    } else {
        p.push([R - 2, stage.t + stage.h * 0.62], ...sway(R, stage.b + 60, suites.b, 3));
        p.push([W / 2, (suites.b + head.t) / 2], [L + 2, head.t - 10], [L, (head.t + under.t) / 2], [under.l - 8, under.b - 4]);
    }

    p.push([under.l + 14, under.b + 5], [under.l + under.w / 2, under.b + 1], [under.r - 4, under.b + 5]);
    if (wide) p.push([under.r + 54, under.b + 26], [under.r + 10, under.b + 62], [aside.l + aside.w * 0.27, aside.t - 34], [aside.l + aside.w * 0.18, aside.t + 40], ...curl(aside.l + aside.w * 0.18, aside.t + aside.h * 0.34, 30), [aside.l + aside.w * 0.22, aside.t + aside.h * 0.72], [aside.l + aside.w * 0.08, aside.b + 20], [mail.l - 30, close.t - 30]);
    else p.push([Math.min(R, under.r + 20), under.b + 16], [under.r - 30, under.b + 26], [L + 24, under.b + 28], ...sway(L, under.b + 80, aside.b, 2));

    const k = Math.min(1, (R - 4 - mail.r) / 80); // the tick shrinks to the room a phone has
    p.push([mail.l - (wide ? 44 : 14), mail.t - 90], [mail.l - (wide ? 34 : 13), mail.t + 4], [mail.l + 6, mail.b + 6], [mail.l + mail.w / 2, mail.b + 2], [mail.r - 6, mail.b + 6]);
    if (k > 0.2) p.push([mail.r + 18 * k, mail.b + 6], [mail.r + 36 * k, mail.b + 20 * k], [mail.r + 48 * k, mail.b + 4], [mail.r + 78 * k, mail.b - 52 * k]);

    const path = smooth(p, 5), upTo = (k) => smooth(p.slice(0, k), 5).n;
    const down = depth(path.y);
    // What the line switches on as it gets there: each job at its loop, each test round when it has done its work.
    const marks = all('job').map((el, i) => ({ el, at: indexAt(down, jobs[i].t + 40) }));
    const from = upTo(stageAt), till = upTo(stageEnd);
    all('step').forEach((el, i) => {
        let at = from;
        while (at < till && path.x[at] < stage.l + stage.w * [0.34, 0.62, 0.97][i]) at++;
        marks.push({ el, at });
    });
    return { ...path, depth: down, marks, signed: Math.min(path.n - 1, upTo(SIGN.length)), width: wide ? 5.5 : 4 };
}

function run(canvas) {
    const page = canvas.parentElement, root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    const scribble = document.querySelector('#splash path');
    let line, W, H, top = 0, head = 0, raf = 0, then = 0, color = '', intro = null, signing = 0;
    let ox, oy, vx, vy, touched = 0;
    const mouse = { x: 0, y: 0, dx: 0, dy: 0, on: false };

    const wake = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(frame); } };
    const place = () => { top = Math.max(0, Math.min(window.scrollY - PAD, page.offsetHeight - H)); canvas.style.top = `${top}px`; };
    const paint = () => { color = getComputedStyle(root).getPropertyValue('--color-accent'); };
    const goal = () => {
        const y = window.scrollY + innerHeight;
        if (reduced || y >= Math.min(root.scrollHeight - 8, line.depth[line.n - 1] + 40)) return line.n - 1; // the address is in view: finish the tick
        return Math.max(line.signed, indexAt(line.depth, y - innerHeight * 0.26) - 1);
    };

    function measure() {
        W = root.clientWidth; H = Math.min(innerHeight + PAD * 2, page.offsetHeight);
        const dpr = Math.min(devicePixelRatio || 1, 2);
        canvas.width = W * dpr; canvas.height = H * dpr;
        canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const drawn = line ? line.depth[Math.floor(head)] : -1;
        line = plan(page, W);
        [ox, oy, vx, vy] = [0, 0, 0, 0].map(() => new Float32Array(line.n));
        if (drawn >= 0) head = Math.max(line.signed, indexAt(line.depth, drawn));
        place(); wake();
    }

    // The scribble's own points, taken from the splash drawing, so the hand-over cannot be seen.
    function begin() {
        const last = goal(), first = Math.min(last, indexAt(line.depth, window.scrollY - 20)), n = last - first + 1;
        const m = scribble.getScreenCTM(), length = scribble.getTotalLength();
        const from = Array.from({ length: n }, (_, i) => { const q = scribble.getPointAtLength((length * i) / Math.max(1, n - 1)); return [m.a * q.x + m.e, m.d * q.y + m.f + window.scrollY]; });
        head = last; intro = { first, n, from, at: performance.now() };
        const splash = document.getElementById('splash');
        scribble.remove(); splash.classList.add('is-done'); setTimeout(() => splash.remove(), 700);
        canvas.classList.add('is-above');
        setTimeout(() => root.classList.add('is-open'), 380);
        wake();
    }

    function sway(lo, hi, dt) { // the line gives a little when the pointer brushes it, then settles
        let energy = 0;
        const s = Math.min(2, dt / 16.7);
        for (let i = lo + 1; i < hi; i++) {
            if (mouse.on) {
                const d = Math.hypot(line.x[i] + ox[i] - mouse.x, line.y[i] + oy[i] - mouse.y);
                if (d < 56) { const f = (1 - d / 56) * 0.22; vx[i] += mouse.dx * f; vy[i] += mouse.dy * f; }
            }
            vx[i] = (vx[i] + ((ox[i - 1] + ox[i + 1] - 2 * ox[i]) * 0.32 - ox[i] * 0.035) * s) * 0.9 ** s;
            vy[i] = (vy[i] + ((oy[i - 1] + oy[i + 1] - 2 * oy[i]) * 0.32 - oy[i] * 0.035) * s) * 0.9 ** s;
        }
        for (let i = lo + 1; i < hi; i++) { ox[i] += vx[i] * s; oy[i] += vy[i] * s; energy += Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(ox[i]) * 0.1; }
        mouse.dx = mouse.dy = 0; mouse.on = false;
        return energy;
    }

    function frame(now) {
        raf = 0;
        const dt = Math.min(50, now - then); then = now;
        const to = goal(), seen = indexAt(line.depth, window.scrollY - PAD);
        if (to > head) { // draw on at a hand's pace; never spend time on what is already above the screen
            head = Math.max(head, seen - 1);
            head = Math.min(to, head + Math.min(1.5 * dt, Math.max(0.12 * dt, (to - head) * (1 - Math.exp(-dt / 260)))));
        }
        if (Math.abs(window.scrollY - PAD - top) > 90) place();

        const lo = Math.max(0, indexAt(line.depth, top - 20) - 1), hi = Math.floor(head);
        const stop = Math.min(hi, indexAt(line.depth, top + H + 420));
        let morphing = false;
        if (touched) touched = sway(lo, stop, dt) > 0.4 ? 1 : 0;

        ctx.clearRect(0, 0, W, H);
        ctx.beginPath();
        const pen = signing ? line.signed * ease(clamp((now - signing) / 1500)) : line.signed; // rewriting the signature
        if (pen >= line.signed) signing = 0;
        for (let i = lo, up = true; i <= stop; i++) {
            if (i > pen && i < line.signed) { up = true; continue; }
            let x = line.x[i] + ox[i], y = line.y[i] + oy[i];
            if (intro && i >= intro.first && i - intro.first < intro.n) {
                const k = i - intro.first, t = ease(clamp((now - intro.at - (k / intro.n) * 420) / 1050));
                if (t < 1) { morphing = true; x += (intro.from[k][0] - x) * (1 - t); y += (intro.from[k][1] - y) * (1 - t); }
            }
            if (up) ctx.moveTo(x, y - top); else ctx.lineTo(x, y - top);
            up = false;
        }
        ctx.lineWidth = line.width; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.stroke();

        for (const m of line.marks) if (head >= m.at) m.el.classList.add('is-passed');
        if (intro && !morphing) { intro = null; canvas.classList.remove('is-above'); root.classList.add('is-done'); }
        if (intro || signing || touched || head < to) wake();
    }

    const onMove = (e) => {
        if (e.pointerType !== 'mouse' || reduced || intro) return;
        const x = e.clientX, y = e.clientY - page.getBoundingClientRect().top;
        mouse.dx = Math.max(-26, Math.min(26, x - mouse.x)); mouse.dy = Math.max(-26, Math.min(26, y - mouse.y));
        Object.assign(mouse, { x, y, on: true }); touched = 1; wake();
    };
    // Something beside the line was touched: shake the part of it inside that box, across its own direction.
    const onPluck = ({ detail: r }) => {
        if (reduced || intro || !line) return;
        const off = page.getBoundingClientRect().top, end = Math.min(line.n - 1, indexAt(line.depth, r.b - off + 60));
        for (let i = Math.max(1, indexAt(line.depth, r.t - off)); i < end; i++) {
            const x = line.x[i], y = line.y[i] + off;
            if (x < r.l || x > r.r || y < r.t || y > r.b) continue;
            const along = r.r - r.l > r.b - r.t ? (x - r.l) / (r.r - r.l) : (y - r.t) / (r.b - r.t);
            const push = 1.7 * Math.sin(i * 0.17) * Math.sin(along * Math.PI); // still at both ends, like a string
            vx[i] -= (line.y[i + 1] - line.y[i - 1]) * push; vy[i] += (line.x[i + 1] - line.x[i - 1]) * push;
        }
        touched = 1; wake();
    };
    const onSign = () => { if (!reduced && !intro && !signing) { signing = performance.now(); wake(); } };
    const onTheme = new MutationObserver(() => { paint(); wake(); });
    const onSize = new ResizeObserver(measure);
    let gone = false;

    paint();
    // The scribble is drawn by CSS in 0.7 s; wait for that and the font, so nothing is measured twice.
    Promise.all([document.fonts.ready, new Promise((r) => setTimeout(r, scribble ? Math.max(0, 760 - performance.now()) : 0))]).then(() => {
        if (gone) return;
        // The sections arrive after the browser has looked for the #section in the address, so go there now.
        if (scribble && performance.getEntriesByType('navigation')[0]?.type === 'navigate') document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
        measure();
        if (scribble && !reduced) begin();
        else { head = goal(); document.getElementById('splash')?.remove(); root.classList.add('is-open', 'is-done'); }
        onSize.observe(page);
    });
    onTheme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('line:pluck', onPluck);
    window.addEventListener('line:sign', onSign);
    return () => {
        gone = true; cancelAnimationFrame(raf); onTheme.disconnect(); onSize.disconnect();
        window.removeEventListener('scroll', wake); window.removeEventListener('pointermove', onMove); window.removeEventListener('line:pluck', onPluck); window.removeEventListener('line:sign', onSign);
    };
}

export default function Line() {
    const ref = useRef(null);
    useEffect(() => run(ref.current), []);
    return <canvas ref={ref} className="line" aria-hidden="true" />;
}
