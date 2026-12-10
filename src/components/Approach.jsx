import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import ReleaseGate from './ReleaseGate';
import './Approach.css';

// How he tests: the three gates as a working diagram (Hairline), and the same gates as an ordered list.
export default function Approach() {
    const { t } = useLanguage();
    const s = t.site;
    const [read, setRead] = useState('rest');

    return (
        <section id="approach" className="section approach" aria-labelledby="approach-q">
            <div className="container approach__grid">
                <figure className="approach__sheet crop">
                    <ReleaseGate label={s.figure} onRead={setRead} />
                    <figcaption className="approach__read">{s.gateWords[read] ?? read}</figcaption>
                </figure>

                <div className="approach__text">
                    <h2 id="approach-q" className="q">{s.approachQ}</h2>
                    <p className="lead q-lead">{s.approachLead}</p>
                    <ol className="gates">
                        {s.gates.map(([name, line]) => (
                            <li key={name}>
                                <h3>{name}</h3>
                                <p>{line}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
