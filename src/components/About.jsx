import { useLanguage } from '../context/LanguageContext';
import { skillGroups } from '../data/profile';
import './About.css';

// Who he is: the story on the left; the facts and the toolbox as a sheet of rows on the right.
export default function About() {
    const { t } = useLanguage();
    const a = t.about;
    const s = t.site;
    return (
        <section id="about" className="section--tint about" aria-labelledby="about-q">
            <div className="container about__grid">
                <div className="about__text">
                    <h2 id="about-q" className="q">{s.aboutQ}</h2>
                    <p className="about__statement">{a.title.join(' ')}</p>
                    <p className="lead q-lead">{a.p1}</p>
                    <p className="about__p">{a.p2}</p>
                </div>

                <div className="about__facts">
                    <h3 className="toolbox__title">{a.toolbox}</h3>
                    <dl className="facts toolbox set">
                        {skillGroups.map((g) => (
                            <div key={g.key}>
                                <dt>{t.skills.groups[g.key]}</dt>
                                <dd>
                                    <ul className="tools">
                                        {g.tools.map((tool) => <li key={tool.name}>{tool.name}</li>)}
                                    </ul>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
