import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGN, smooth, depth, indexAt, curl, untangle } from './line.js';

test('smooth keeps the ends and spaces its samples evenly', () => {
    const p = smooth(SIGN, 5);
    assert.deepEqual([p.x[0], p.y[0]], SIGN[0]);
    assert.ok(Math.hypot(p.x[p.n - 1] - SIGN.at(-1)[0], p.y[p.n - 1] - SIGN.at(-1)[1]) <= 5);
    for (let i = 1; i < p.n; i++) assert.ok(Math.hypot(p.x[i] - p.x[i - 1], p.y[i] - p.y[i - 1]) < 5.01);
});

test('smooth survives repeated points', () => {
    const p = smooth([[0, 0], [0, 0], [50, 0], [50, 0], [50, 80]]);
    assert.ok(p.n > 20 && p.x.every(Number.isFinite) && p.y.every(Number.isFinite));
});

test('depth only grows, and indexAt finds the place a scroll position maps to', () => {
    const d = depth(Float32Array.from([0, 5, 3, 9, 7, 12]));
    assert.deepEqual([...d], [0, 5, 5, 9, 9, 12]);
    assert.equal(indexAt(d, 6), 3);
    assert.equal(indexAt(d, 99), 6);
});

test('a curl enters and leaves on the same side, further down', () => {
    const c = curl(100, 50, 14);
    assert.ok(Math.abs(c[0][0] - 100) < 0.01 && Math.abs(c.at(-1)[0] - 100) < 0.01 && c.at(-1)[1] > c[0][1]);
});

test('untangle starts and ends on the middle of its box and stays inside it', () => {
    const box = { l: 10, t: 100, w: 900, h: 200 }, u = untangle(box);
    assert.ok(Math.abs(u[0][1] - 200) < 1 && Math.abs(u.at(-1)[1] - 200) < 1);
    assert.ok(u.every(([, y]) => y > 90 && y < 310));
    for (const w of [270, 340, 900]) assert.ok(untangle({ l: 24, t: 0, w, h: 150 }).every(([x]) => x > 8 && x < w + 40), `runs off a ${w}px stage`);
});
