import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import Letters from './Letters';
import './Hero.css';

// Name, role and what he does, with Tegar standing on the edge of the sky and his signature across the picture.
export default function Hero() {
    const { t } = useLanguage();
    const h = t.hero;
    const s = t.site;

    return (
        <>
            <section id="top" className="hero">
                <div className="container hero__in">
                    <div className="hero__text over">
                        <h1 data-swell><Letters text={profile.name} /></h1>
                        <p className="hero__role">{h.role}</p>
                        <p className="hero__lead">{h.title.join(' ')}</p>
                        <div className="hero__cta">
                            <a href="#projects" className="btn btn--ink">{h.ctaWork}</a>
                            <a href={profile.cv} download className="btn">{t.contact.cv}</a>
                        </div>
                        <p className="hero__status">{s.status}</p>
                    </div>
                    {/* Pointing at the portrait has him sign it again. */}
                    <div className="hero__photo" onPointerEnter={() => window.dispatchEvent(new Event('line:sign'))}>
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
