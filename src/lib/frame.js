// The one inspection frame of the page. It springs from thing to thing and takes the shape of each: the splash hands it
// over, the opening test steers it, then it follows what is being read ([data-check]) and what the pointer is on
// ([data-check], [data-point]). The attribute's value, if any, is the label it shows; data-shape is the form it takes
// there (ring, box, under, or corners without one). On a picture with the shape "lens" it becomes a magnifying glass.
let api = null;
export const hold = (el, state, label = '', from) => api?.hold(el, state, label, from);
export const release = () => api?.hold(null);

const STIFF = 420, DAMP = 38, LENS = 176, ZOOM = 1.9;
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountFrame(el) {
    const page = el.parentElement, tag = el.querySelector('b');
    const now = [0, 0, 0, 0], speed = [0, 0, 0, 0]; // left, top, width, height, in the page's own space, so scrolling costs nothing
    let held = null, pointed = null, reading = null, target = null, raf = 0, last = 0, mx = 0, my = 0;

    const box = (r, pad) => { const p = page.getBoundingClientRect(); return [r.left - p.left - pad, r.top - p.top - pad, r.width + 2 * pad, r.height + 2 * pad]; };
    const lens = () => target === pointed && target?.dataset.shape === 'lens';
    const goal = () => (lens() ? box({ left: mx - LENS / 2, top: my - LENS / 2, width: LENS, height: LENS }, 0) : box(target.getBoundingClientRect(), Number(target.dataset.pad ?? 10)));
    const wake = () => { if (!raf && target) { last = performance.now(); raf = requestAnimationFrame(step); } };

    function step(t) {
        raf = 0;
        if (!target?.isConnected) return;
        const to = goal(), dt = Math.min(0.032, (t - last) / 1000) / 2;
        last = t;
        let moving = false;
        for (let i = 0; i < 4; i++) {
            for (let n = 0; n < 2; n++) { speed[i] += ((to[i] - now[i]) * STIFF - speed[i] * DAMP) * dt; now[i] += speed[i] * dt; }
            if (!still() && (Math.abs(to[i] - now[i]) > 0.3 || Math.abs(speed[i]) > 4)) moving = true;
        }
        if (!moving) { now.splice(0, 4, ...to); speed.fill(0); }
        el.style.translate = `${now[0]}px ${now[1]}px`;
        el.style.width = `${Math.max(0, now[2])}px`; el.style.height = `${Math.max(0, now[3])}px`;
        if (lens()) { // the same picture, larger, moved so that the glass shows what lies under its middle
            const r = box(target.querySelector('img').getBoundingClientRect(), 0);
            el.style.backgroundSize = `${r[2] * ZOOM}px ${r[3] * ZOOM}px`;
            el.style.backgroundPosition = [0, 1].map((i) => `${now[i + 2] / 2 - (now[i] + now[i + 2] / 2 - r[i]) * ZOOM}px`).join(' ');
        }
        if (moving || held) wake(); // what is being repaired moves under it
    }

    function go(from) {
        target = held?.el || pointed || reading;
        const on = el.classList.contains('is-on');
        if (target) {
            if (from) now.splice(0, 4, ...box(from, 0));
            else if (!on) { const g = goal(); now.splice(0, 4, g[0] - 22, g[1] - 22, g[2] + 44, g[3] + 44); speed.fill(0); } // comes into focus around it
            el.dataset.state = held ? held.state : 'ok';
            const text = held ? held.label : pointed ? pointed.dataset.check || pointed.dataset.point || '' : '';
            if (text) tag.textContent = text;
            el.classList.toggle('has-label', !!text);
            el.dataset.side = target.dataset.side ?? ''; // where the label has room
            const glass = target.dataset.shape === 'lens';
            el.dataset.shape = glass && !lens() ? '' : target.dataset.shape ?? '';
            el.style.backgroundImage = lens() ? `url(${target.querySelector('img').currentSrc})` : '';
            wake();
        }
        el.classList.toggle('is-on', !!target);
    }

    // What the reader has in front of them, and which items they have come past.
    let queued = 0;
    const look = () => {
        queued = 0;
        const eye = innerHeight * 0.46;
        let best = null, near = Infinity;
        page.querySelectorAll('[data-check]').forEach((it) => {
            const r = it.getBoundingClientRect();
            if (r.top < innerHeight * 0.72) it.classList.add('is-ok');
            if (r.bottom < 110 || r.top > innerHeight - 40) return;
            const gap = Math.max(r.top - eye, eye - r.bottom, 0);
            if (gap < near) { near = gap; best = it; }
        });
        if (best !== reading) { reading = best; go(); }
    };
    const onScroll = () => { if (pointed) { pointed = null; go(); } queued ||= requestAnimationFrame(look); };
    const onMove = (e) => {
        if (e.pointerType !== 'mouse' || (e.clientX === mx && e.clientY === my)) return; // Chrome repeats moves while scrolling
        mx = e.clientX; my = e.clientY;
        const next = e.target.closest?.('[data-check], [data-point]') ?? null;
        if (next !== pointed) { pointed = next; go(); } else if (lens()) wake();
    };
    const onLeave = () => { pointed = null; go(); };
    const resized = new ResizeObserver(() => { wake(); onScroll(); });

    api = { hold(target, state, label, from) { held = target && { el: target, state, label }; go(from); } };
    resized.observe(page);
    window.addEventListener('scroll', onScroll, { passive: true });
    page.addEventListener('pointermove', onMove, { passive: true });
    page.addEventListener('pointerleave', onLeave);
    return () => {
        api = null; cancelAnimationFrame(raf); cancelAnimationFrame(queued); resized.disconnect();
        window.removeEventListener('scroll', onScroll);
        page.removeEventListener('pointermove', onMove);
        page.removeEventListener('pointerleave', onLeave);
    };
}
