// How far a part of the page is through its scene, from 0 to 1. It starts when its top is at `from` (a share of the
// screen height, 1 is the bottom edge) and is over when its top is at `to`, or with `to`
// 'end': when its foot reaches the foot of the screen (a tall track with a pinned view in it),
// 'through': when its foot is where its top was at the start.
export function progress(top, height, view, from, to) {
    const start = from * view;
    const stop = to === 'end' ? view - height : to === 'through' ? start - height : to * view;
    return Math.round(Math.min(1, Math.max(0, (start - top) / (start - stop))) * 1000) / 1000;
}

// One frame of catching up with the scroll, `ms` after the last one. A turn of the wheel is a jump of a hundred
// pixels; the scenes glide there instead, at the same pace on a 60 and a 120 Hz screen.
export function glide(p, goal, ms) {
    const next = p + (goal - p) * (1 - Math.exp(-ms / 110));
    return Math.abs(goal - next) < 0.001 ? goal : next;
}

// One step within a scene: it starts at `from`, takes `length` of the scene, and slows down as it arrives.
export const part = (p, from, length) => 1 - (1 - Math.min(1, Math.max(0, (p - from) / length))) ** 2;

// The first lines of real code from a test file: starting at the line with `start`, without comments, prints and gaps.
export function peek(code, start, count) {
    const all = code.split('\n');
    const lines = all.slice(all.findIndex((l) => l.includes(start))).filter((l) => l.trim() && !/^\s*(\/\/|#|print\()/.test(l)).slice(0, count);
    const indent = Math.min(...lines.map((l) => l.search(/\S/)));
    return lines.map((l) => l.slice(indent).replace(/\s+\/\/ .*$/, ''));
}
