import { useLanguage } from '../context/LanguageContext';
import { pluck } from '../lib/hover';
import Letters from './Letters';
import './Experience.css';

// Where he has worked, set like a CV: dates, then the job. The line ties one loop at each and draws its rule.
export default function Experience() {
    const { t } = useLanguage();
    const e = t.experience;
    const shake = (ev) => { const r = ev.currentTarget.getBoundingClientRect(); pluck(r.left, r.top, r.left + 70, r.bottom); };

    return (
        <section id="experience" className="section work" aria-labelledby="work-h">
            <div className="container work__grid over">
                <h2 id="work-h" data-swell><Letters text={t.site.work} /></h2>
                <ol className="jobs">
                    {e.jobs.map((job) => (
                        <li key={job.company} className="job fill" data-line="job" onPointerEnter={shake}>
                            <p className="job__when">{job.date}<span>{job.location}</span></p>
                            <div>
                                <h3>{job.role}</h3>
                                <p className="job__company">{job.company}</p>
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
