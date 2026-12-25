import { test } from 'node:test';
import assert from 'node:assert/strict';
import { glide, part, peek, progress } from './progress.js';

test('a scene runs from 0 to 1 and stays inside', () => {
    assert.equal(progress(900, 200, 1000, 0.8, 0.3), 0);
    assert.equal(progress(800, 200, 1000, 0.8, 0.3), 0);
    assert.equal(progress(550, 200, 1000, 0.8, 0.3), 0.5);
    assert.equal(progress(-50, 200, 1000, 0.8, 0.3), 1);
});

test('a pinned track is over when its foot reaches the foot of the screen', () => {
    assert.equal(progress(0, 3000, 1000, 0, 'end'), 0);
    assert.equal(progress(-1000, 3000, 1000, 0, 'end'), 0.5);
    assert.equal(progress(-2000, 3000, 1000, 0, 'end'), 1);
});

test('"through" lasts as long as the part is tall', () => {
    assert.equal(progress(700, 200, 1000, 0.7, 'through'), 0);
    assert.equal(progress(600, 200, 1000, 0.7, 'through'), 0.5);
    assert.equal(progress(500, 200, 1000, 0.7, 'through'), 1);
});

test('a scene glides to its goal, arrives, and does not depend on the frame rate', () => {
    const after = (frames, ms) => { let p = 0; for (let i = 0; i < frames; i++) p = glide(p, 1, ms); return p; };
    assert.ok(after(1, 16) < 0.2);
    assert.ok(Math.abs(after(6, 16) - after(12, 8)) < 1e-9);
    assert.equal(after(60, 16), 1);
    assert.equal(glide(0.5, 0.5, 16), 0.5);
});

test('a step within a scene waits, runs and stays done', () => {
    assert.deepEqual([0.1, 0.2, 0.3, 0.4, 0.9].map((p) => +part(p, 0.2, 0.2).toFixed(2)), [0, 0, 0.75, 1, 1]);
});

test('peek keeps real code only', () => {
    const code = ["skip()", "  it('logs in', () => {", '    // Open the page', '', "    cy.visit('/login'); // go", '    print("x")', '    done();', '  });'].join('\n');
    assert.deepEqual(peek(code, "it('logs in", 3), ["it('logs in', () => {", "  cy.visit('/login');", '  done();']);
});
