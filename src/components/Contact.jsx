import { useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import { part } from '../lib/progress';
import { place, useScene } from '../lib/scroll';
import { Download, Tick } from './Icons';
import Rise from './Rise';
import './Contact.css';

const PARTS = ['experience', 'approach', 'projects', 'about'];

// The result of the run: what the visitor has read, what they skipped, and how to reach him.
export default function Contact({ read }) {
    const { t } = useLanguage();
    const c = t.contact;
    const n = t.nav;
    const root = useRef(null), mail = useRef(null);
    // A ball comes up and grows until it is the ground of the last screen.
    useScene(root, 0.94, 0.3, (p, el) => {
        const [ball, text] = el.children, r = 44 * 420 ** p, q = part(p, 0.4, 0.35);
        ball.style.clipPath = p < 1 ? `circle(${r}px at 50% ${r}px)` : '';
        place(text, q < 1 ? `translateY(${(1 - q) * 60}px)` : '', q);
    });
    useScene(mail, 0.92, 0.58, (p, el) => el.style.setProperty('--p', p));
    const [status, setStatus] = useState('idle'); // idle | copied | failed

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
        <footer ref={root} id="contact" className="contact" aria-labelledby="contact-h">
            <div className="contact__ball" />
            <div className="container">
                <div className="contact__top">
                    <div>
                        <h2 id="contact-h"><Rise text={t.site.close} how="scan" /></h2>
                        <p className="lead">{c.body}</p>
                    </div>
                    <div className="contact__read">
                        <p>{t.site.read.replace('{n}', PARTS.filter((id) => read.includes(id)).length).replace('{all}', PARTS.length)}</p>
                        <ul>{PARTS.map((id) => <li key={id} data-state={read.includes(id) ? 'ok' : undefined}><a href={`#${id}`} className="link"><Tick />{n[id]}</a></li>)}</ul>
                    </div>
                </div>

                <p ref={mail} className="contact__mail"><a href={`mailto:${profile.email}`} data-check="" data-pad="14"><span>{profile.email}</span></a></p>
                <div className="contact__actions">
                    <button type="button" className="btn btn--ink" onClick={copy}>{status === 'copied' ? c.copied : c.copy}</button>
                    <a href={profile.cv} download className="btn">{c.cv}<Download /></a>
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
