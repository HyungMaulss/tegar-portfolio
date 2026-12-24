import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, offset, blur, read } from './checks.js';

test('contrast matches the WCAG reference values', () => {
    assert.equal(contrast([0, 0, 0], [255, 255, 255]).toFixed(1), '21.0');
    assert.equal(contrast([118, 118, 118], [255, 255, 255]).toFixed(2), '4.54');
    assert.equal(contrast([10, 20, 30], [10, 20, 30]), 1);
});

test('offset reads tilt and shift, and nothing from an untouched element', () => {
    const c = Math.cos(-Math.PI / 22.5), s = Math.sin(-Math.PI / 22.5); // -8 degrees
    const got = offset(`matrix(${c}, ${s}, ${-s}, ${c}, 3, 4)`);
    assert.equal(got.angle.toFixed(1), '8.0');
    assert.equal(got.shift, 5);
    assert.deepEqual(offset('none'), { angle: 0, shift: 0 });
});

test('blur reads pixels and treats no filter as sharp', () => {
    assert.equal(blur('blur(14px)'), 14);
    assert.equal(blur('none'), 0);
});

test('read finds the typo a visitor sees, not the order in the document', () => {
    assert.equal(read([{ text: 'Teg', left: 0 }, { text: 'a', left: 80 }, { text: 'r', left: 60 }]), 'Tegra');
    assert.equal(read([{ text: 'Teg', left: 0 }, { text: 'a', left: 60 }, { text: 'r', left: 80 }]), 'Tegar');
});
