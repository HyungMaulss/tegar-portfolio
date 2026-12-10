import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { projectLinks, sourceIds } from '../data/profile';
import './Projects.css';

// The rest of the work as an index that opens: one row per project, each opening into its case.
export default function Projects() {
    const { t } = useLanguage();
    const p = t.projects;
    const s = t.site;
    const items = p.items.filter((i) => i.id !== 'cypress');

    return (
        <section id="projects" className="section" aria-labelledby="projects-q">
            <div className="container">
                <div className="work__head">
                    <h2 id="projects-q" className="q">{s.projectsQ}</h2>
                    <p className="lead">{p.note}</p>
                </div>

                <ol className="index set">
                    {items.map((item, i) => {
                        const links = projectLinks[item.id] || {};
                        const hasSource = sourceIds.includes(item.id);
                        return (
                            <li key={item.id}>
                                <details className="row" open={hasSource || item.id === 'ambang'}>
                                    <summary className="row__sum">
                                        <span className="row__n num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                                        <h3 className="row__title">{item.title}</h3>
                                        <span className="row__type">{item.type}</span>
                                        <span className="row__stack">{item.tags.join(', ')}</span>
                                        <span className="row__line">{item.desc}</span>
                                    </summary>
                                    <div className={`row__case ${links.shot ? 'has-shot' : ''}`}>
                                        {links.shot && (
                                            <figure className="row__shot crop">
                                                <div className="row__slot" data-slot={item.id} data-kind="product" data-alt={`${item.title}, the live product`}>
                                                    <img src={links.shot} alt={`${item.title}, ${item.type.toLowerCase()}`} width="1000" height="625" loading="lazy" />
                                                </div>
                                            </figure>
                                        )}
                                        <div className="row__body">
                                            <p>{item.desc}</p>
                                            <p className="row__links">
                                                {hasSource && <Link to={`/code/${item.id}`} className="link">{s.readCode}</Link>}
                                                {links.live && <a href={links.live} className="link" target="_blank" rel="noopener noreferrer">{s.live}</a>}
                                                {links.code && <a href={links.code} className="link" target="_blank" rel="noopener noreferrer">{s.code}</a>}
                                                {!hasSource && !links.code && links.shot && <span className="row__note">{s.private}</span>}
                                            </p>
                                        </div>
                                    </div>
                                </details>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
