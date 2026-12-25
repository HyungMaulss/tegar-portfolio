import { useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { part } from '../lib/progress';
import { place, useScene } from '../lib/scroll';
import { Tick } from './Icons';
import Rise from './Rise';
import './Experience.css';

// One job: its rail is drawn and its lines slide in as the reader comes past it.
function Job({ job, onHere }) {
    const ref = useRef(null);
    useScene(ref, 0.74, 'through', (p, el) => {
        place(el.querySelector('.job__rail'), p < 1 ? `scaleY(${p})` : '');
        el.querySelectorAll('.job__when, :scope > div > *').forEach((line, i) => { const q = part(p, i * 0.1, 0.32); place(line, q < 1 ? `translateX(${(1 - q) * 72}px)` : '', q); });
        onHere(p > 0.35);
    });

    return (
        <li ref={ref} className="job" data-check="" data-pad="0">
            <Tick /><i className="job__rail" />
            <p className="job__when">{job.date}<span>{job.location}</span></p>
            <div>
                <h3>{job.role}</h3>
                <p className="job__company">{job.company}</p>
                <p className="job__summary">{job.summary}</p>
                <p className="job__tags">{job.tags.map((tag, i, all) => <span key={tag} style={{ '--i': i }}>{tag}{i < all.length - 1 && ', '}</span>)}</p>
            </div>
        </li>
    );
}

// Where he has worked, set like a CV. A counter rolls back to the month each job began.
export default function Experience() {
    const { t } = useLanguage();
    const jobs = t.experience.jobs;
    const [passed, setPassed] = useState(() => new Set());
    const here = Math.max(0, ...passed);
    const onHere = (i) => (on) => { if (on !== passed.has(i)) setPassed((all) => { const next = new Set(all); if (on) next.add(i); else next.delete(i); return next; }); };
    const began = jobs.map((job) => job.date.split(' ')); // 'Nov 2024 to Feb 2025'

    return (
        <section id="experience" className="section work" aria-labelledby="work-h">
            <div className="container work__grid">
                <div className="work__side">
                    <h2 id="work-h"><Rise text={t.site.work} /></h2>
                    <p className="since" aria-hidden="true">
                        {[0, 1].map((part) => <span key={part} className="since__reel"><span style={{ '--at': here }}>{began.map((date, i) => <b key={i}>{date[part]}</b>)}</span></span>)}
                    </p>
                </div>
                <ol className="jobs">{jobs.map((job, i) => <Job key={job.company} job={job} onHere={onHere(i)} />)}</ol>
            </div>
        </section>
    );
}
