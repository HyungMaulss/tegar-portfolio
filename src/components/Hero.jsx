import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import Wordmark from './Wordmark';
import './Hero.css';

// Poster: the proof ground under the whole first screen, the name measured on it, the portrait standing on the right.
export default function Hero() {
    const { t } = useLanguage();
    const h = t.hero;
    const s = t.site;

    // Template punctuation (gate 63): the facts are written with middle dots; the page sets them with commas.
    const plain = (v) => v.replaceAll(' · ', ', ');

    return (
        <section id="top" className="hero">
            <div className="container hero__grid">
                <div className="hero__text">
                    <Wordmark name={profile.name} labels={s.metrics} />
                    <p className="hero__role">{h.role}</p>
                    <p className="lead hero__lead">{h.title.join(' ')}</p>
                    <div className="hero__cta">
                        <a href="#projects" className="btn btn--primary">{h.ctaWork}</a>
                        <a href="#contact" className="btn">{h.ctaContact}</a>
                    </div>
                </div>
                <figure className="hero__figure">
                    <div className="hero__photo crop">
                        <img src={profile.photo} alt={h.photoAlt} width="760" height="928" fetchPriority="high" />
                    </div>
                    <figcaption>{s.status}</figcaption>
                </figure>
            </div>

            {/* The four facts a recruiter scans for, at the foot of the first screen. */}
            <dl className="container facts-strip" aria-label={t.factsLabel}>
                {t.facts.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{plain(value)}</dd></div>
                ))}
            </dl>
        </section>
    );
}
