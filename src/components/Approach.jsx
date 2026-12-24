import { useLanguage } from '../context/LanguageContext';
import CodeLink from './CodeLink';
import './Approach.css';

// How he tests: the line goes in as a knot and gets calmer over each of the three rounds.
export default function Approach() {
    const { t } = useLanguage();
    const s = t.site;

    return (
        <section id="approach" className="section test" aria-labelledby="test-h" data-line="test">
            <div className="container over">
                <div className="test__head">
                    <h2 id="test-h">{s.approach}</h2>
                    <p className="lead">{s.approachLead}</p>
                </div>
                <div className="test__stage" data-line="stage" role="img" aria-label={s.figure} />
                <ol className="test__steps">
                    {s.gates.map(([name, line]) => <li key={name}><h3>{name}</h3><p>{line}</p></li>)}
                </ol>
                <p className="test__run">
                    <span>{t.projects.sampleRun}: {s.run}</span>
                    <CodeLink id="cypress" className="link">{s.readCode}</CodeLink>
                </p>
            </div>
        </section>
    );
}
