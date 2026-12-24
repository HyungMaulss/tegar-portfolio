import { useLanguage } from '../context/LanguageContext';
import './Experience.css';

// Where he has worked. The line runs down beside the jobs and ties one loop at each.
export default function Experience() {
    const { t } = useLanguage();
    const e = t.experience;

    return (
        <section id="experience" className="section work" aria-labelledby="work-h">
            <div className="container work__grid over">
                <h2 id="work-h">{e.title}</h2>
                <ol className="jobs">
                    {e.jobs.map((job) => (
                        <li key={job.company} className="job" data-line="job">
                            <p className="job__when">{job.date}, {job.location}</p>
                            <h3>{job.role}</h3>
                            <p className="job__company">{job.company}</p>
                            <p className="job__summary">{job.summary}</p>
                            <p className="job__tags">{job.tags.join(', ')}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
