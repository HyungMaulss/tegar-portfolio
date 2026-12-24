import { useLanguage } from '../context/LanguageContext';
import { Tick } from './Icons';
import Rise from './Rise';
import './Experience.css';

// Where he has worked, set like a CV. The rail fills and ticks each job off as the reader comes past it.
export default function Experience() {
    const { t } = useLanguage();

    return (
        <section id="experience" className="section work" aria-labelledby="work-h">
            <div className="container work__grid">
                <h2 id="work-h"><Rise text={t.site.work} /></h2>
                <ol className="jobs">
                    {t.experience.jobs.map((job) => (
                        <li key={job.company} className="job" data-check="" data-pad="0">
                            <Tick />
                            <p className="job__when">{job.date}<span>{job.location}</span></p>
                            <div>
                                <h3>{job.role}</h3>
                                <p className="job__company">{job.company}</p>
                                <p className="job__summary">{job.summary}</p>
                                <p className="job__tags">{job.tags.map((tag, i, all) => <span key={tag} style={{ '--i': i }}>{tag}{i < all.length - 1 && ', '}</span>)}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
