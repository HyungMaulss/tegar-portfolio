import { useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { part } from '../lib/progress';
import { place, useScene } from '../lib/scroll';
import './Cycle.css';

// One sentence about the job. Its words come one by one while a single shape turns into what they say:
// a release, the bug in it, the lens that finds it, the report, and the pass.
const POINTS = 180;
const box = (w, h, n) => (a) => (Math.abs(Math.cos(a) / w) ** n + Math.abs(Math.sin(a) / h) ** n) ** (-1 / n);
const FORMS = [box(132, 132, 8), (a) => 142 + 20 * Math.cos(10 * a), () => 124, box(116, 152, 11), () => 146]
    .map((radius) => Array.from({ length: POINTS }, (_, i) => radius((i / POINTS) * 2 * Math.PI)));
const TURNS = [-7, 9, 0, 3, 0];

const outline = (a, b, k) => `M${a.map((r, i) => {
    const angle = (i / POINTS) * 2 * Math.PI, R = r + (b[i] - r) * k;
    return `${(200 + R * Math.cos(angle)).toFixed(1)} ${(200 + R * Math.sin(angle)).toFixed(1)}`;
}).join('L')}Z`;

export default function Cycle() {
    const { t } = useLanguage();
    const track = useRef(null);
    const phrases = t.site.cycle;

    useScene(track, 0.35, 'end', (p, el) => {
        const at = Math.min(p * FORMS.length, FORMS.length - 0.001), phase = Math.floor(at), last = Math.max(0, phase - 1);
        const x = Math.min(1, (at - phase) / 0.5), k = x * x * (3 - 2 * x); // it changes in the first half of a phrase and rests in the second
        el.dataset.phase = phase;
        for (const word of el.querySelectorAll('[data-from]')) { const q = part(p, word.dataset.from, 0.075); place(word, q < 1 ? `translateY(${(1 - q) * 0.55}em) rotate(${(1 - q) * 5}deg)` : '', q); }
        el.querySelector('.cycle__form').setAttribute('d', outline(FORMS[last], FORMS[phase], k));
        el.querySelector('.cycle__turn').style.rotate = `${TURNS[last] + (TURNS[phase] - TURNS[last]) * k}deg`;
    });

    return (
        <section ref={track} className="cycle" data-phase="0">
            <div className="container cycle__view">
                <p className="cycle__say">
                    <span className="visually-hidden">{phrases.join(' ')}</span>
                    <span aria-hidden="true">
                        {phrases.map((phrase, i) => (
                            <span key={phrase} className="cycle__phrase">
                                {phrase.split(' ').map((word, n, all) => <span key={n} data-from={(i + (n / all.length) * 0.6) / phrases.length}>{word}{' '}</span>)}
                            </span>
                        ))}
                    </span>
                </p>
                <svg className="cycle__shape" viewBox="0 0 400 400" aria-hidden="true">
                    <path className="cycle__handle" d="M288 288l72 72" />
                    <g className="cycle__turn">
                        <path className="cycle__form" d={outline(FORMS[0], FORMS[0], 0)} />
                        <path className="cycle__tape" d="M168 68v66h64V68M118 284h58" />
                        <path className="cycle__lines" d="M190 128h84M126 194h148M126 234h148M126 274h96" pathLength="1" />
                        <g className="cycle__bug"><circle cx="200" cy="200" r="96" /><path d="M200 140v72M200 252v2" /></g>
                        <path className="cycle__tick" d="M136 206l44 44 86-94" pathLength="1" />
                    </g>
                </svg>
            </div>
        </section>
    );
}
