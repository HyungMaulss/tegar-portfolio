import { useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import { pluck } from '../lib/hover';
import Letters from './Letters';
import './Contact.css';

// The close, back on the sky field: the line underlines the address and ends in a tick.
export default function Contact() {
    const { t } = useLanguage();
    const c = t.contact;
    const n = t.nav;
    const [status, setStatus] = useState('idle'); // idle | copied | failed

    const mail = useRef(null);
    const shake = () => { const r = mail.current.getBoundingClientRect(); pluck(r.left - 20, r.top + r.height / 2, r.right + 90, r.bottom + 30); };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(profile.email);
            setStatus('copied');
            shake();
        } catch {
            setStatus('failed');
        }
        setTimeout(() => setStatus('idle'), 2500);
    };

    const links = [
        [c.linkedin, profile.linkedin],
        [c.github, profile.github],
        [c.whatsapp, profile.whatsapp],
    ];

    return (
        <footer id="contact" className="contact" aria-labelledby="contact-h">
            <div className="container over">
                <h2 id="contact-h" data-line="close" data-swell><Letters text={c.title.join(' ')} /></h2>
                <p className="lead">{c.body}</p>
                <p className="contact__mail"><a ref={mail} href={`mailto:${profile.email}`} data-line="mail" data-swell onPointerEnter={shake}><Letters text={profile.email} /></a></p>
                <div className="contact__actions">
                    <button type="button" className="btn btn--ink" onClick={copy}>{status === 'copied' ? c.copied : c.copy}</button>
                    <a href={profile.cv} download className="btn">{c.cv}</a>
                </div>
                <p className="contact__status" role="status">{status === 'failed' ? c.copyFailed : ''}</p>

                <div className="contact__foot">
                    <p>© {new Date().getFullYear()} {profile.name}, {t.footer.place}</p>
                    <ul>
                        {links.map(([label, href]) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="link">{label}</a></li>)}
                        <li><a href={profile.deckPdf} download className="link" aria-label={n.deckPdf}>{n.deck} PDF</a></li>
                        <li><a href={profile.deckPpt} download className="link" aria-label={n.deckPpt}>{n.deck} PPT</a></li>
                    </ul>
                </div>
            </div>
        </footer>
    );
}
