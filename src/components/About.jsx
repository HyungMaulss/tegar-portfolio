import { useLanguage } from '../context/LanguageContext';
import { skillGroups } from '../data/profile';
import './About.css';

// One sentence the line underlines, then the story and the toolbox.
export default function About() {
    const { t } = useLanguage();
    const a = t.about;
    return (
        <section id="about" className="section about" aria-labelledby="about-h">
            <div className="container over">
                <h2 id="about-h" className="about__say" data-line="head">{a.title[0]}<br /><span data-line="under">{a.title[1]}</span></h2>
                <div className="about__grid" data-line="aside">
                    <div className="about__text">
                        <p className="lead">{a.p1}</p>
                        <p>{a.p2}</p>
                        <h3>{a.toolbox}</h3>
                        <dl className="tools">
                            {skillGroups.map((g) => (
                                <div key={g.key}>
                                    <dt>{t.skills.groups[g.key]}</dt>
                                    <dd>{g.tools.map((tool) => tool.name).join(', ')}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </div>
        </section>
    );
}
