import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { glide, progress } from './progress';

// Scroll is the motor of the page: a scene runs from 0 to 1 as the reader moves on, and back when they go back.
// What keeps it smooth: scenes glide after the scroll; everything that depends on it is read in one go, before anything is
// written (each read after a write makes the browser lay out the page again); and what moves does so by transform and
// opacity on a layer of its own (see `place`), so nothing is redrawn.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = new Set(), readers = new Set();
let queued = 0, before = 0, moved = false, running = false;

function look() {
    moved = false;
    const view = innerHeight, end = scrollY + view >= document.documentElement.scrollHeight - 2; // nothing may stay half done at the foot of the page
    for (const s of scenes) {
        const { top, height } = s.el.getBoundingClientRect();
        s.goal = calm.matches || (end && top < view) ? 1 : progress(top, height, view, s.from, s.to);
    }
    for (const read of readers) read();
}

function run(time) {
    const ms = Math.max(0, Math.min(50, time - before));
    let going = false;
    before = time;
    if (moved) look();
    for (const s of scenes) {
        if (s.p === s.goal && !s.stale) continue;
        s.p = calm.matches || s.p < 0 ? s.goal : glide(s.p, s.goal, ms); // the first time there is nothing to glide from
        s.stale = false;
        going ||= s.p !== s.goal;
        running = s.p > 0 && s.p < 1;
        s.draw(s.p, s.el);
    }
    queued = going || moved ? requestAnimationFrame(run) : 0;
}

const wake = () => {
    moved = true;
    if (!queued) { before = performance.now(); queued = requestAnimationFrame(run); }
};
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', wake);
new ResizeObserver(wake).observe(document.body);

// For anything else that follows the scroll: called once in a frame in which it moved. Returns the way to stop.
export function onScroll(read) {
    readers.add(read); wake();
    return () => { readers.delete(read); };
}

// Puts a part of a scene somewhere. It has a layer only while its scene runs: many waiting layers slow the whole page
// down, and text is crisper without one.
export function place(el, transform, opacity = '') {
    el.style.transform = transform;
    el.style.opacity = opacity;
    el.style.willChange = running && transform ? 'transform, opacity' : '';
}

// `from` and `to` are described in progress.js. `draw` gets the progress and the element.
export function useScene(ref, from, to, draw) {
    const onDraw = useEffectEvent(draw);
    const scene = useRef(null);
    useEffect(() => {
        const s = scene.current = { el: ref.current, from, to, p: -1, goal: 0, draw: (p, el) => onDraw(p, el) };
        scenes.add(s); wake();
        return () => { scenes.delete(s); };
    }, [ref, from, to]);
    useEffect(() => { scene.current.stale = true; wake(); }); // a render can replace the parts (another language): draw them again
}

export function useMedia(query) {
    const [on, setOn] = useState(() => matchMedia(query).matches);
    useEffect(() => {
        const media = matchMedia(query), change = () => setOn(media.matches);
        media.addEventListener('change', change);
        return () => media.removeEventListener('change', change);
    }, [query]);
    return on;
}
