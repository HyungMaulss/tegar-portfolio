import { useLanguage } from '../context/LanguageContext';
import './Experience.css';

// Where he has worked: one row per job under an ink rule, the current one tagged.
export default function Experience() {
    const { t } = useLanguage();
    const e = t.experience;
    const s = t.site;

    return (
        <section id="experience" className="section--band" aria-labelledby="work-q">
            <div className="container">
                <h2 id="work-q" className="q">{s.workQ}</h2>
                <ol className="jobs set">
                    {e.jobs.map((job) => (
                        <li key={job.company} className={`job ${job.current ? 'is-current' : ''}`}>
                            <p className="job__when">
                                <span>{job.date}</span>
                                <span>{job.location}</span>
                            </p>
                            <div>
                                <h3 className="job__role">
                                    {job.role}
                                    {job.current && <span className="job__now">{e.now}</span>}
                                </h3>
                                <p className="job__company">{job.company}</p>
                            </div>
                            <div>
                                <p className="job__summary">{job.summary}</p>
                                <p className="job__tags">{job.tags.join(', ')}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
