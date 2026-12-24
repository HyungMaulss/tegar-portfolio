import { useLanguage } from '../context/LanguageContext';
import { projectLinks, sourceIds } from '../data/profile';
import CodeLink from './CodeLink';
import Letters from './Letters';
import './Projects.css';

// Finished products first (largest first), then the test suites, then coursework.
const PRODUCTS = ['ambang', 'absensip', 'erteku', 'agent-mine', 'cashflow'];

export default function Projects() {
    const { t } = useLanguage();
    const p = t.projects;
    const s = t.site;
    const find = (id) => p.items.find((i) => i.id === id);
    const course = p.items.filter((i) => !PRODUCTS.includes(i.id) && !sourceIds.includes(i.id));

    return (
        <section id="projects" className="section" aria-labelledby="projects-h">
            <div className="container over">
                <h2 id="projects-h" data-swell><Letters text={s.projects} /></h2>

                <ul className="shots">
                    {PRODUCTS.map(find).map((item, i) => {
                        const { live, code, shot } = projectLinks[item.id];
                        const to = live || code;
                        const img = <img src={shot} alt="" width="1000" height="625" loading={i ? 'lazy' : undefined} />;
                        return (
                            <li key={item.id} className="shot">
                                <div className="shot__img" data-line="shot">
                                    {/* The picture repeats the text link beside it, so only the pointer needs it. */}
                                    {to
                                        ? <a className="tilt" href={to} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" data-peek={live ? s.live : s.code}>{img}</a>
                                        : <div className="tilt" data-peek={s.private}>{img}</div>}
                                </div>
                                <div className="shot__text">
                                    <h3>{item.title}</h3>
                                    <p>{item.desc}</p>
                                    <p className="shot__meta">{item.type}. {item.tags.join(', ')}</p>
                                    <p className="shot__links">
                                        {live && <a href={live} target="_blank" rel="noopener noreferrer" className="link">{s.live}<span className="visually-hidden">: {item.title}</span></a>}
                                        {code
                                            ? <a href={code} target="_blank" rel="noopener noreferrer" className="link">{s.code}<span className="visually-hidden">: {item.title}</span></a>
                                            : <span className="shot__private">{s.private}</span>}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>

                <div className="suites">
                    <div className="suites__head">
                        <h3>{s.suites}</h3>
                        <p>{p.note}</p>
                    </div>
                    <ul className="suites__list" data-line="suites">
                        {sourceIds.map(find).map((item) => (
                            <li key={item.id}>
                                <CodeLink id={item.id} className="suite fill">
                                    <strong>{item.title}</strong>
                                    <span>{item.desc}</span>
                                    <em>{s.readCode}</em>
                                </CodeLink>
                            </li>
                        ))}
                        <li className="suites__course">
                            <h3>{s.course}</h3>
                            {course.map((item) => <p key={item.id}><strong>{item.title}.</strong> {item.desc}</p>)}
                        </li>
                    </ul>
                </div>
            </div>
        </section>
    );
}
