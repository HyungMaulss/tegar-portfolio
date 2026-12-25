import { useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { skillGroups, usageOf } from '../data/profile';
import { place, useScene } from '../lib/scroll';
import './About.css';

// Where each tool and letter lies before it is put in place: scattered, but the same every time.
const stray = (i, span) => Math.round(Math.sin(i * 12.9898 + span) * span);

// One sentence whose last word breaks, then the story beside a toolbox that sorts itself out.
export default function About() {
    const { t } = useLanguage();
    const a = t.about;
    const s = t.site;
    const [picked, setPicked] = useState('Cypress');
    const tool = skillGroups.flatMap((g) => g.tools).find((x) => x.name === picked);
    const used = usageOf(tool, t);
    const say = a.title.join(' '), cut = say.lastIndexOf(' ') + 1;
    const word = useRef(null), tools = useRef(null);
    // The word it is about falls apart in the middle of the screen, and is whole again before it leaves.
    useScene(word, 0.86, 0.3, (p, el) => [...el.children].forEach((letter, i) => {
        const out = Math.sin(p * Math.PI);
        place(letter, p > 0 && p < 1 ? `translateY(${out * (0.35 + Math.abs(stray(i, 60)) / 100)}em) rotate(${out * stray(i, 70)}deg)` : '');
    }));
    // The tools come in as a heap and find their group. A plain wrapper moves: the button's drawn outline is slow to restyle.
    useScene(tools, 0.94, 0.42, (p, el) => el.querySelectorAll('dd > span').forEach((it, i) => {
        const out = (1 - p) ** 1.5;
        place(it, p < 1 ? `translate(${out * stray(i, 96)}px, ${out * stray(i * 3, 110)}px) rotate(${out * stray(i * 2, 48)}deg)` : '');
    }));

    return (
        <section id="about" className="section about" aria-labelledby="about-h">
            <div className="container">
                <h2 id="about-h" className="about__say">
                    <span className="visually-hidden">{say}</span>
                    <span aria-hidden="true">{say.slice(0, cut)}<span ref={word} className="about__break">{[...say.slice(cut)].map((c, i) => <span key={i}>{c}</span>)}</span></span>
                </h2>
                <div className="about__grid">
                    <div className="about__text">
                        <p className="lead">{a.p1}</p>
                        <p>{a.p2}</p>
                    </div>
                    <div data-check="" data-pad="20">
                        <h3>{a.toolbox}</h3>
                        <dl ref={tools} className="tools">
                            {skillGroups.map((g) => (
                                <div key={g.key}>
                                    <dt>{t.skills.groups[g.key]}</dt>
                                    <dd>
                                        {g.tools.map(({ name }) => (
                                            <span key={name}><button type="button" className="tool" aria-pressed={name === picked}
                                                onClick={() => setPicked(name)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(name)}>{name}</button></span>
                                        ))}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <div className="used" aria-live="polite">
                            <p key={picked}>{used.length ? <><strong>{picked}.</strong> {s.usedIn}: {used.join('; ')}.</> : <><strong>{picked}.</strong> {s.unused}</>}</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
