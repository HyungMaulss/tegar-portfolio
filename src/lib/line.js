// The line's geometry. Pure functions on [x, y] points, so Node can test them; Line.jsx places and draws the result.

// "Tegar" in one stroke, on a 340 x 150 box: crossbar, stem, then e g a r.
export const SIGN_BOX = [340, 150];
export const SIGN = [
    [2, 34], [24, 21], [62, 23], [104, 19], [126, 9], [122, 0], [104, 6], [86, 28], [76, 62], [62, 94], [42, 105], [27, 95], [35, 81], [60, 83], [85, 92],
    [107, 84], [119, 66], [111, 54], [97, 62], [94, 84], [107, 99], [127, 92],
    [147, 66], [167, 56], [159, 52], [141, 62], [137, 84], [149, 96], [165, 82], [174, 58], [171, 90], [161, 130], [142, 147], [128, 136], [142, 117], [173, 98],
    [195, 74], [215, 56], [207, 52], [189, 62], [185, 84], [196, 97], [211, 84], [221, 58], [218, 84], [227, 98], [241, 86],
    [251, 62], [255, 52], [263, 62], [279, 58], [275, 82], [281, 98], [303, 92], [334, 72],
];

const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// A centripetal Catmull-Rom curve through the points, resampled so neighbours sit `step` px apart.
export function smooth(input, step = 5) {
    const p = input.filter((q, i) => !i || Math.hypot(q[0] - input[i - 1][0], q[1] - input[i - 1][1]) > 0.5);
    const ends = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
    const all = [ends(p[0], p[1]), ...p, ends(p.at(-1), p.at(-2))];
    const xs = [p[0][0]], ys = [p[0][1]];
    let left = step, [px, py] = p[0];
    const walk = (x, y) => {
        let d = Math.hypot(x - px, y - py);
        while (d >= left) {
            px = lerp(px, x, left / d); py = lerp(py, y, left / d);
            xs.push(px); ys.push(py);
            d = Math.hypot(x - px, y - py); left = step;
        }
        left -= d; px = x; py = y;
    };
    for (let i = 1; i < all.length - 2; i++) {
        const [a, b, c, d] = all.slice(i - 1, i + 3);
        const knot = (u, v) => Math.max(1e-3, Math.sqrt(Math.hypot(u[0] - v[0], u[1] - v[1])));
        const t1 = knot(a, b), t2 = t1 + knot(b, c), t3 = t2 + knot(c, d);
        const mix = (u, v, s, e, t) => [lerp(u[0], v[0], (t - s) / (e - s)), lerp(u[1], v[1], (t - s) / (e - s))];
        const n = Math.max(6, Math.ceil(Math.hypot(b[0] - c[0], b[1] - c[1]) / 3));
        for (let j = 1; j <= n; j++) {
            const t = lerp(t1, t2, j / n), m = mix(b, c, t1, t2, t);
            const [x, y] = mix(mix(mix(a, b, 0, t1, t), m, 0, t2, t), mix(m, mix(c, d, t2, t3, t), t1, t3, t), t1, t2, t);
            walk(x, y);
        }
    }
    return { x: Float32Array.from(xs), y: Float32Array.from(ys), n: xs.length };
}

// The lowest point reached so far at each sample. It only grows, so scroll position maps to one place on the line.
export function depth(y) {
    const out = new Float32Array(y.length);
    let low = -Infinity;
    for (let i = 0; i < y.length; i++) out[i] = low = Math.max(low, y[i]);
    return out;
}

// First index whose value is at least v, in an array that only grows.
export function indexAt(sorted, v) {
    let a = 0, b = sorted.length;
    while (a < b) { const m = (a + b) >> 1; if (sorted[m] < v) a = m + 1; else b = m; }
    return a;
}

// Travelling down at x, one loop to the right, then on down.
export const curl = (x, y, r) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const a = Math.PI - (i * Math.PI) / 4;
    return [x + r + r * Math.cos(a), y + r * Math.sin(a) + i * 1.4];
});

// Left to right through a box: a knot, then even coils, then a small wave, then straight. One round of testing each.
export function untangle({ l, t, w, h }) {
    const out = [], N = 420, loops = Math.min(1, 0.42 + (w / h) * 0.12); // fewer loops on a narrow stage
    for (let i = 0; i <= N; i++) {
        const k = i / N, a = (k * 11 + ramp(0, 0.3, k) * 4) * loops * Math.PI * 2, turn = a * 0.37;
        const noise = ramp(0, 0.07, k) * (1 - 0.46 * ramp(0.27, 0.36, k) - 0.42 * ramp(0.57, 0.74, k) - 0.12 * ramp(0.86, 0.97, k));
        const knot = 1 - ramp(0.2, 0.36, k); // how far the loops are from plain circles
        const r = Math.min(h * 0.45 * noise, w * k + 8) * (1 - knot * 0.22 * (1 + Math.sin(a * 1.27))); // opens from the left edge, never past it
        const x = Math.cos(a), y = Math.sin(a) * (1 - knot * 0.3);
        out.push([
            l + w * k + r * ramp(0.12, 0.5, noise) * (x * Math.cos(turn) - y * Math.sin(turn)),
            t + h / 2 + r * (x * Math.sin(turn) + y * Math.cos(turn)),
        ]);
    }
    return out;
}
