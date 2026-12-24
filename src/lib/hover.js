// Every pointer effect on the page, from one set of listeners. Mouse only: touch gets the scroll effects instead.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const put = (el, vars) => Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));

// Asks Line.jsx to shake the part of the line that lies inside a box (client coordinates).
export const pluck = (l, t, r, b) => window.dispatchEvent(new CustomEvent('line:pluck', { detail: { l, t, r, b } }));

// Letters near the pointer get heavier and lift. Words keep their width meanwhile, so no line can re-wrap.
function swell(head, e) {
    head.querySelectorAll('.letters__w').forEach((w) => { w.style.width ||= `${w.getBoundingClientRect().width}px`; });
    const letters = [...head.querySelectorAll('.letters__w > span')].map((el) => [el, el.getBoundingClientRect()]);
    const reach = parseFloat(getComputedStyle(head).fontSize) * 1.5;
    letters.forEach(([el, r]) => {
        const near = Math.max(0, 1 - Math.hypot(e.clientX - r.left - r.width / 2, (e.clientY - r.top - r.height / 2) * 0.8) / reach);
        el.style.fontWeight = near ? 600 + Math.round(near * 200) : '';
        el.style.top = near ? `${(-0.11 * near * near).toFixed(3)}em` : '';
    });
}
const settle = (head) => head.querySelectorAll('.letters__w, .letters__w > span').forEach((el) => el.removeAttribute('style'));

export function hover(peek) {
    const left = (e, sel) => { const el = e.target.closest?.(sel); return el && !el.contains(e.relatedTarget) ? el : null; };

    // Fills spread from where the pointer came in, and shrink to where it goes out.
    const onEdge = (e) => {
        if (e.pointerType !== 'mouse') return;
        const el = left(e, '.btn, .fill'), r = el?.getBoundingClientRect();
        if (el) put(el, { '--x': `${e.clientX - r.left}px`, '--y': `${e.clientY - r.top}px` });
        if (e.type !== 'pointerout') return;
        const tilt = left(e, '.tilt'), head = left(e, '[data-swell]');
        if (tilt) put(tilt, { '--rx': '0deg', '--ry': '0deg' });
        if (head) settle(head);
        if (left(e, '[data-peek]')) peek.classList.remove('is-on');
    };

    const onMove = (e) => {
        if (e.pointerType !== 'mouse' || still()) return;
        const on = (sel) => e.target.closest?.(sel);
        const tilt = on('.tilt'), head = on('[data-swell]'), hero = on('.hero'), pic = on('[data-peek]');
        if (tilt) { const r = tilt.getBoundingClientRect(); put(tilt, { '--ry': `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`, '--rx': `${(0.5 - (e.clientY - r.top) / r.height) * 6}deg` }); }
        if (head) swell(head, e);
        if (hero) put(hero, { '--px': (e.clientX / innerWidth - 0.5).toFixed(3), '--py': (e.clientY / innerHeight).toFixed(3) });
        if (pic) { // a label that trails the pointer and says what a click does
            peek.style.translate = `${e.clientX}px ${e.clientY}px`;
            if (!peek.classList.contains('is-on')) { peek.textContent = pic.dataset.peek; void peek.offsetWidth; peek.classList.add('is-on'); }
        }
    };

    document.addEventListener('pointerover', onEdge);
    document.addEventListener('pointerout', onEdge);
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
        document.removeEventListener('pointerover', onEdge);
        document.removeEventListener('pointerout', onEdge);
        document.removeEventListener('pointermove', onMove);
    };
}
