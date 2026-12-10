import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import Logo from './Logo';
import './Footer.css';

// Colophon block: the mark, one paragraph of credits and place, the real links.
export default function Footer() {
    const { t } = useLanguage();
    const links = [
        [t.contact.linkedin, profile.linkedin],
        [t.contact.github, profile.github],
    ];

    return (
        <footer className="footer proof">
            <div className="container footer__inner">
                <Logo variant="mark" title="" />
                <p className="footer__colophon">
                    © {new Date().getFullYear()} {profile.name}, {t.footer.place}. {t.site.colophon}
                </p>
                <ul className="footer__links">
                    {links.map(([label, href]) => (
                        <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="link">{label}</a></li>
                    ))}
                    <li><a href={`mailto:${profile.email}`} className="link">Email</a></li>
                </ul>
            </div>
        </footer>
    );
}
