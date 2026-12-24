import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import './Hero.css';

// The greeting on a full sky field, Tegar standing on its edge, his signature across the picture.
export default function Hero() {
    const { t } = useLanguage();
    const h = t.hero;
    const s = t.site;

    return (
        <>
            <section id="top" className="hero">
                <div className="container hero__in">
                    <div className="hero__text over">
                        <h1>{h.hello} <span>{profile.name}.</span></h1>
                        <p className="hero__lead"><strong>{s.intro}</strong> {h.title.join(' ')}</p>
                        <div className="hero__cta">
                            <a href="#projects" className="btn btn--ink">{h.ctaWork}</a>
                            <a href={profile.cv} download className="btn">{t.contact.cv}</a>
                        </div>
                        <p className="hero__status">{s.status}</p>
                    </div>
                    <div className="hero__photo">
                        <img src={profile.photo} alt={h.photoAlt} width="760" height="928" fetchPriority="high" />
                    </div>
                    <span className="hero__sign" data-line="sign" aria-hidden="true" />
                </div>
            </section>

            {/* The four facts a recruiter scans for, right under the first screen. */}
            <dl className="container facts over" aria-label={t.factsLabel}>
                {t.facts.map(([label, value]) => (
                    <div key={label} data-line="fact"><dt>{label}</dt><dd>{value.replaceAll(' · ', ', ')}</dd></div>
                ))}
            </dl>
        </>
    );
}
