import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { skillGroups, usageOf } from '../data/profile';
import Letters from './Letters';
import './About.css';

// One sentence the line underlines, then the story, then a toolbox that says where each tool was used.
export default function About() {
    const { t } = useLanguage();
    const a = t.about;
    const s = t.site;
    const [picked, setPicked] = useState('Cypress');
    const tool = skillGroups.flatMap((g) => g.tools).find((x) => x.name === picked);
    const used = usageOf(tool, t);

    return (
        <section id="about" className="section about" aria-labelledby="about-h">
            <div className="container over">
                <h2 id="about-h" className="about__say" data-line="head" data-swell><Letters text={a.title[0]} /><br /><span data-line="under"><Letters text={a.title[1]} /></span></h2>
                <div className="about__grid" data-line="aside">
                    <div className="about__text">
                        <p className="lead">{a.p1}</p>
                        <p>{a.p2}</p>
                        <h3>{a.toolbox}</h3>
                        <dl className="tools">
                            {skillGroups.map((g) => (
                                <div key={g.key}>
                                    <dt>{t.skills.groups[g.key]}</dt>
                                    <dd>
                                        {g.tools.map(({ name }) => (
                                            <button key={name} type="button" className="tool fill" aria-pressed={name === picked}
                                                onClick={() => setPicked(name)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(name)}>{name}</button>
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
