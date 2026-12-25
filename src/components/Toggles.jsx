import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { spread } from '../lib/spread';
import './Toggles.css';

export function ThemeToggle() {
    const { t } = useLanguage();
    // index.html sets data-theme before paint; read it back instead of duplicating the logic.
    const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
    const next = theme === 'dark' ? 'light' : 'dark';

    const toggle = () => {
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch { /* private mode */ }
        setTheme(next);
    };

    return (
        <button type="button" className="toggle theme-toggle" onClick={(e) => spread(e.currentTarget, toggle)} aria-label={next === 'dark' ? t.theme.toDark : t.theme.toLight}>
            <span className="theme-toggle__icon" data-theme={theme} aria-hidden="true" />
        </button>
    );
}

export function LanguageSwitch() {
    const { language, setLanguage, t } = useLanguage();
    return (
        <button type="button" className="toggle lang-switch" aria-label={t.lang.change} onClick={(e) => spread(e.currentTarget, () => setLanguage(language === 'en' ? 'id' : 'en'))}>
            {['en', 'id'].map((code) => <span key={code} data-on={language === code || undefined}>{code.toUpperCase()}</span>)}
        </button>
    );
}
