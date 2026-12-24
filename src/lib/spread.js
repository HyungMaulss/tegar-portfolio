import { flushSync } from 'react-dom';

// A change that spreads over the page from the control that was pressed. Without View Transitions it just happens.
// Pass `loading` when the change needs a chunk: it waits for that, and gives React a moment to swap it in.
export function spread(el, change, loading) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
    const r = el.getBoundingClientRect(), root = document.documentElement;
    root.style.setProperty('--from-x', `${r.left + r.width / 2}px`);
    root.style.setProperty('--from-y', `${r.top + r.height / 2}px`);
    const start = () => document.startViewTransition(async () => {
        flushSync(change);
        if (loading) await new Promise((done) => setTimeout(done, 60));
    });
    if (loading) loading.then(start, change); else start();
}
