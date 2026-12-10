import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import './Contact.css';

// The close: one ink band with the address, the files and where he is.
export default function Contact() {
    const { t } = useLanguage();
    const c = t.contact;
    const n = t.nav;
    const [status, setStatus] = useState('idle'); // idle | copied | failed
    const [question, answer] = c.title;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(profile.email);
            setStatus('copied');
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
        <section id="contact" className="contact" aria-labelledby="contact-q">
            <div className="container contact__grid">
                <div className="contact__main">
                    <h2 id="contact-q" className="q">{question}</h2>
                    <p className="lead contact__answer">{answer} {c.body}</p>
                    <a href={`mailto:${profile.email}`} className="contact__email">{profile.email}</a>
                    <div className="contact__actions">
                        <button type="button" className="btn" onClick={copy}>
                            {status === 'copied' ? c.copied : c.copy}
                        </button>
                        <a href={profile.cv} download className="btn">{c.cv}</a>
                    </div>
                    <p className="contact__status" role="status">{status === 'failed' ? c.copyFailed : ''}</p>
                </div>

                <dl className="contact__facts">
                    <div>
                        <dt>{n.deck}</dt>
                        <dd className="contact__files">
                            <a href={profile.deckPdf} download aria-label={n.deckPdf} className="link">PDF</a>
                            <a href={profile.deckPpt} download aria-label={n.deckPpt} className="link">PPT</a>
                        </dd>
                    </div>
                    {links.map(([label, href]) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd><a href={href} target="_blank" rel="noopener noreferrer" className="link">{href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}</a></dd>
                        </div>
                    ))}
                    <div>
                        <dt>{t.site.base}</dt>
                        <dd>Jakarta, Indonesia</dd>
                    </div>
                </dl>
            </div>
        </section>
    );
}
