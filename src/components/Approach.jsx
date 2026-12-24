import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { still } from '../lib/frame';
import CodeLink from './CodeLink';
import Demo from './Demo';
import { Tick } from './Icons';
import Rise from './Rise';
import './Approach.css';

// One bug in an example shop, followed through three rounds. Each beat is [round, how long it stays, in ms]; Demo.jsx draws it.
const BEATS = [[0, 600], [0, 750], [0, 750], [0, 900], [0, 2600], [1, 800], [1, 1200], [1, 1900], [1, 1700], [1, 2800], [2, 1700], [2, 800], [2, 750], [2, 850], [2, 750], [2, 0]];
const STARTS = [0, 5, 10], ENDS = [4, 9, 15], LAST = BEATS.length - 1;
const STILL = [4, 8, LAST]; // the one picture that says most about each round, for people who asked for less motion

export default function Approach() {
    const { t } = useLanguage();
    const s = t.site;
    const d = t.demo;
    const stage = useRef(null);
    const [beat, setBeat] = useState(() => (still() ? STILL[0] : 0));
    const [playing, setPlaying] = useState(() => !still());
    const [seen, setSeen] = useState(false);
    const round = BEATS[beat][0];
    const over = beat === LAST;

    useEffect(() => { // plays only while someone can see it
        const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
        watch.observe(stage.current);
        return () => watch.disconnect();
    }, []);

    useEffect(() => {
        if (!playing || !seen || over) return;
        const next = setTimeout(() => setBeat(beat + 1), BEATS[beat][1]);
        return () => clearTimeout(next);
    }, [beat, playing, seen, over]);

    const open = (i) => { setBeat(still() ? STILL[i] : STARTS[i]); setPlaying(!still()); };
    const control = () => { if (over) open(0); else setPlaying(!playing); };

    return (
        <section id="approach" className="section" aria-labelledby="test-h">
            <div className="container">
                <h2 id="test-h"><Rise text={s.approach} how="scan" /></h2>
                <p className="lead test__lead">{s.approachLead}</p>

                <div className="test__grid">
                    <ol className="test__steps">
                        {s.gates.map(([name, line], i) => {
                            const past = round > i || over;
                            return (
                                <li key={name}>
                                    <button type="button" className="step" data-point="" data-pad="6" data-state={past ? 'ok' : undefined} aria-current={round === i ? 'step' : undefined} onClick={() => open(i)}>
                                        <Tick /><strong>{name}</strong><span>{line}</span>
                                        <i style={{ '--done': past ? 1 : round < i ? 0 : (beat - STARTS[i] + 1) / (ENDS[i] - STARTS[i] + 1) }} />
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                    <div ref={stage} className="test__stage" data-check="" data-pad="12">
                        <Demo beat={beat} round={round} />
                        <div className="test__bar">
                            {!still() && <button type="button" className="btn test__control" onClick={control}>{over ? d.again : playing ? d.pause : d.play}</button>}
                            <span aria-hidden="true">{s.gates[round][0]}</span>
                        </div>
                    </div>
                </div>

                <p className="test__run">
                    <span>{t.projects.sampleRun}: {s.run}</span>
                    <CodeLink id="cypress" className="link">{s.readCode}</CodeLink>
                </p>
            </div>
        </section>
    );
}
