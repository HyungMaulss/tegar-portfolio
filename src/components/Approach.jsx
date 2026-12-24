import { useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { pluck } from '../lib/hover';
import CodeLink from './CodeLink';
import Letters from './Letters';
import './Approach.css';

// How he tests: the line goes in as a knot and gets calmer over each round, which it ticks off as it leaves.
export default function Approach() {
    const { t } = useLanguage();
    const s = t.site;
    const stage = useRef(null);
    const shake = (e) => { const r = e.currentTarget.getBoundingClientRect(), b = stage.current.getBoundingClientRect(); pluck(r.left - 20, b.top - 30, r.right + 20, b.bottom + 30); };

    return (
        <section id="approach" className="section test" aria-labelledby="test-h" data-line="test">
            <div className="container over">
                <div className="test__head">
                    <h2 id="test-h" data-swell><Letters text={s.approach} /></h2>
                    <p className="lead">{s.approachLead}</p>
                </div>
                <div ref={stage} className="test__stage" data-line="stage" role="img" aria-label={s.figure} />
                <ol className="test__steps">
                    {s.gates.map(([name, line]) => (
                        <li key={name} className="step fill" data-line="step" onPointerEnter={shake}>
                            <h3>{name}<svg viewBox="0 0 26 20" aria-hidden="true"><path pathLength="1" d="M2 11c3 1 5 4 7 7C12 11 17 5 24 2" /></svg></h3>
                            <p>{line}</p>
                        </li>
                    ))}
                </ol>
                <p className="test__run">
                    <span>{t.projects.sampleRun}: {s.run}</span>
                    <CodeLink id="cypress" className="link">{s.readCode}</CodeLink>
                </p>
            </div>
        </section>
    );
}
