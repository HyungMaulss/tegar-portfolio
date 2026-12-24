import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ThemeToggle, LanguageSwitch } from './Toggles';
import { Menu, Close, Tick } from './Icons';
import DownloadMenu from './DownloadMenu';
import Logo from './Logo';
import './Navbar.css';

// In the order the sections appear on the page.
const LINKS = [
    'experience', 'approach', 'projects', 'about', 'contact',
];

export default function Navbar({ read, onRead }) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [here, setHere] = useState('');

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 64);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Tells the reader which section they are in.
    useEffect(() => {
        const seen = new IntersectionObserver((list) => list.forEach((e) => setHere((h) => (e.isIntersecting ? e.target.id : h === e.target.id ? '' : h))), { rootMargin: '-40% 0px -55%' });
        ['top', ...LINKS].forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el); });
        return () => seen.disconnect();
    }, []);

    // Staying in a section for a moment counts as reading it; scrolling past it does not.
    useEffect(() => {
        if (!LINKS.includes(here)) return;
        const stayed = setTimeout(() => onRead(here), 1200);
        return () => clearTimeout(stayed);
    }, [here, onRead]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    // One line for the whole menu: it slides to the link under the pointer, then back to the current section.
    const links = useRef(null), line = useRef(null);
    const slide = (link) => {
        if (link) Object.assign(line.current.style, { translate: `${link.offsetLeft}px`, width: `${link.offsetWidth}px` });
        line.current.style.opacity = link ? 1 : 0;
    };
    const current = () => links.current.querySelector('[aria-current]');
    useEffect(() => { // also runs when the font arrives or the window is resized, which move the links
        const sized = new ResizeObserver(() => slide(current()));
        sized.observe(links.current);
        return () => sized.disconnect();
    }, [here, t]);

    const close = () => setOpen(false);

    return (
        <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
            <nav className="nav__inner container" aria-label="Primary">
                <a href="#top" className="nav__brand" aria-label={t.nav.home} onClick={close}>
                    <Logo variant="mark" title="" />
                </a>

                <div id="nav-menu" className="nav__menu">
                    <ul ref={links} className="nav__links" onPointerOver={(e) => e.pointerType === 'mouse' && slide(e.target.closest('a') || current())} onPointerLeave={() => slide(current())}>
                        {LINKS.map((id) => (
                            <li key={id} data-state={read.includes(id) ? 'ok' : undefined}><a href={`#${id}`} className="nav__link" aria-current={here === id ? 'true' : undefined} onClick={close}><Tick />{t.nav[id]}</a></li>
                        ))}
                        <li ref={line} className="nav__line" aria-hidden="true" />
                    </ul>
                    <div className="nav__tools">
                        <LanguageSwitch />
                        <ThemeToggle />
                        <DownloadMenu />
                    </div>
                </div>

                <div className="nav__mobile">
                    <DownloadMenu className="dl--short" />
                    <button
                        type="button"
                        className="nav__toggle"
                        aria-expanded={open}
                        aria-controls="nav-menu"
                        aria-label={open ? t.nav.close : t.nav.menu}
                        onClick={() => setOpen((o) => !o)}
                    >
                        {open ? <Close /> : <Menu />}
                    </button>
                </div>
            </nav>
        </header>
    );
}
