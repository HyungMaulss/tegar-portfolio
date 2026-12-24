import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowUp } from './Icons';

// Appears when the reader heads back up, or reaches the end, so it never covers what they are reading. Sits above the "Ask about Tegar" launcher.
export default function BackToTop() {
    const { t } = useLanguage();
    const [on, setOn] = useState(false);

    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY, end = y + window.innerHeight > document.documentElement.scrollHeight - 320;
            if (Math.abs(y - last) < 6 && !end) return;
            setOn(y > 600 && (y < last || end));
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Focus moves first: this button hides on the way up, and Chrome stops a smooth scroll when the focused element vanishes.
    const toTop = () => {
        document.querySelector('.nav__brand')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <button
            type="button"
            className={`to-top ${on ? 'is-on' : ''}`}
            aria-label={t.footer.top}
            tabIndex={on ? 0 : -1}
            onClick={toTop}
        >
            <ArrowUp />
        </button>
    );
}
