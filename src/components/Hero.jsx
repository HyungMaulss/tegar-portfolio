import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import { contrast, offset, read } from '../lib/checks';
import { hold, release, still } from '../lib/frame';
import { part } from '../lib/progress';
import { place, useScene } from '../lib/scroll';
import { Download, Tick } from './Icons';
import './Hero.css';

// The page arrives with bugs in it. It is then tested in front of the visitor: found, marked, fixed, tested again.
// Each part has two bugs, and breaking the page again brings the ones not seen last time. Hero.css holds what they do.
const PARTS = ['photo', 'name', 'text', 'button'];
const ARRIVES_WITH = { photo: 'blur', name: 'swap', button: 'tilt' };
const SETS = [{ photo: 'flip', name: 'drop', text: 'tiny', button: 'slip' }, { photo: 'blur', name: 'swap', text: 'pale', button: 'tilt' }];
const [FIRST, LAST] = profile.name.split(' ');

const css = (el) => getComputedStyle(el);
const rgb = (color) => {
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = color; c.fillRect(0, 0, 1, 1);
    return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
};

// Each looks at what is painted and returns nothing when the part is right, or the bug it sees and its size.
const CHECKS = {
    photo: (hero) => {
        const turn = Math.abs(parseFloat(css(hero.querySelector('.hero__figure')).rotate)) || 0;
        if (turn > 0.5) return ['flip', turn];
        const coarse = [...hero.querySelectorAll('.hero__figure img')].find((img) => !css(img).clipPath.includes('100%') && img.naturalWidth < img.clientWidth / 2);
        return coarse && ['blur', coarse.naturalWidth];
    },
    name: (hero) => {
        const pieces = [...hero.querySelectorAll('[data-piece]')].map((el) => ({ text: el.textContent, left: el.getBoundingClientRect().left, top: el.getBoundingClientRect().top }));
        const fall = Math.max(...pieces.map((p) => Math.abs(p.top - pieces[0].top)));
        if (fall > 2) return ['drop', fall];
        return read(pieces) !== FIRST && ['swap', 1];
    },
    text: (hero) => {
        const lead = hero.querySelector('.hero__lead'), size = parseFloat(css(lead).fontSize) * (lead.getBoundingClientRect().width / lead.offsetWidth);
        if (size < 12) return ['tiny', size];
        const n = contrast(rgb(css(lead).color), rgb(css(hero).backgroundColor));
        return n < 4.5 && ['pale', n];
    },
    button: (hero) => {
        const o = offset(css(hero.querySelector('[data-part="button"]')).transform);
        return o.angle > 0.5 ? ['tilt', o.angle] : o.shift > 1 && ['slip', o.shift];
    },
};

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
// Waits for the transitions themselves: on a busy computer they end later than their length says.
const settled = async (el) => {
    await pause(60);
    await Promise.race([pause(1500), Promise.all(el.getAnimations({ subtree: true }).filter((a) => a.transitionProperty).map((a) => a.finished.catch(() => {})))]);
};

export default function Hero() {
    const { t, language } = useLanguage();
    const h = t.hero;
    const s = t.site;
    const x = t.test;
    const root = useRef(null);
    const hurry = useRef(false); // the visitor moved on: finish without the show
    const busy = useRef(true);
    const [bugs, setBugs] = useState(() => (document.getElementById('splash') && !still() && !location.hash ? ARRIVES_WITH : {})); // part: bug
    const [smashed, setSmashed] = useState(0);
    const [run, setRun] = useState('run'); // run | broken | pass
    const [rows, setRows] = useState({}); // part: { state: look | bug | ok, bug, fixed }
    const [sum, setSum] = useState(null); // { found, left, seconds }

    const facts = useRef(null);
    useScene(facts, 1, 0.76, (p, el) => [...el.children].forEach((fact, i) => { const q = part(p, i * 0.19, 0.4); place(fact, q < 1 ? `translateY(${(1 - q) * 48}px)` : '', q); }));

    const words = useRef(null); // the current language, also in the middle of a run
    const say = ([bug, n]) => x.bugs[bug].replace('{n}', n.toLocaleString(language, { maximumFractionDigits: n < 5 ? 1 : 0 }));

    const test = useCallback(async ({ quiet = false, from, gone = () => false } = {}) => {
        const hero = root.current, began = performance.now();
        const wait = (ms) => (hurry.current ? null : pause(ms));
        const part = (id) => hero.querySelector(`[data-part="${id}"]`);
        const mark = (id, row) => setRows((all) => ({ ...all, [id]: row }));
        const show = (...a) => { if (!quiet && !gone()) hold(...a); };
        let found = 0, left = 0;
        hurry.current = quiet || still();
        setRows({}); setSum(null);

        for (const id of PARTS) {
            mark(id, { state: 'look' });
            show(part(id), 'look', '', id === PARTS[0] ? from : undefined);
            await wait(id === PARTS[0] ? 300 : 210);
            let bug = CHECKS[id](hero);
            const fixed = !!bug;
            if (bug) {
                found++;
                mark(id, { state: 'bug', bug });
                show(part(id), 'bug', words.current.say(bug));
                await wait(300);
                if (id === 'photo') await hero.querySelector('img').decode().catch(() => {}); // on a slow line it is blurred because it is still loading
                setBugs((all) => ({ ...all, [id]: undefined }));
                await settled(hero); // the repair itself, then the same test again
                bug = CHECKS[id](hero);
            }
            if (gone()) return;
            if (bug) left++;
            mark(id, bug ? { state: 'bug', bug } : { state: 'ok', fixed });
            show(part(id), bug ? 'bug' : 'ok', bug ? words.current.say(bug) : words.current.passed(fixed));
            await wait(fixed ? 120 : 70);
        }
        if (gone()) return;
        const b = part('button').getBoundingClientRect(), r = hero.getBoundingClientRect();
        hero.style.setProperty('--wx', `${b.left + b.width / 2 - r.left}px`);
        hero.style.setProperty('--wy', `${b.top + b.height / 2 - r.top}px`);
        setSum({ found, left, seconds: (performance.now() - began) / 1000 });
        setRun(left ? 'broken' : 'pass');
        busy.current = false;
        await wait(800);
        if (!gone() && !busy.current) release();
    }, []);

    useEffect(() => { words.current = { say, passed: (fixed) => (fixed ? x.fixed : x.passed) }; });
    // Takes the four corners over from the splash once the font and the small portrait are there.
    useEffect(() => {
        let gone = false;
        const splash = document.getElementById('splash'), html = document.documentElement;
        const ready = Promise.all([document.fonts.ready, root.current.querySelector('.hero__blur').decode().catch(() => {}), pause(splash ? Math.max(0, 600 - performance.now()) : 0)]);
        Promise.race([ready, pause(2000)]).then(() => {
            if (gone) return;
            // The sections arrive after the browser has looked for the #section in the address, so go there now.
            if (splash && performance.getEntriesByType('navigation')[0]?.type === 'navigate') document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
            const from = splash?.querySelector('.corners').getBoundingClientRect();
            html.classList.add('is-open');
            splash?.classList.add('is-done'); setTimeout(() => splash?.remove(), 500);
            test({ quiet: !splash || window.scrollY > 200, from, gone: () => gone }).then(() => html.classList.add('is-done'));
        });
        const skip = () => { hurry.current = true; };
        const away = () => { if (window.scrollY > innerHeight * 0.4) skip(); };
        window.addEventListener('scroll', away, { passive: true });
        const moves = ['wheel', 'touchmove', 'keydown'];
        moves.forEach((m) => window.addEventListener(m, skip, { passive: true }));
        return () => { gone = true; release(); window.removeEventListener('scroll', away); moves.forEach((m) => window.removeEventListener(m, skip)); };
    }, [test]);

    const smash = async () => {
        if (busy.current) return;
        busy.current = true;
        release(); setSum(null); setRows({}); setRun('broken'); setBugs(SETS[smashed % SETS.length]); setSmashed(smashed + 1);
        if (root.current.getBoundingClientRect().top < -60) window.scrollTo({ top: 0, behavior: 'smooth' });
        await pause(800);
        test();
    };

    const done = PARTS.filter((id) => rows[id]?.state === 'ok').length;

    return (
        <>
            <section id="top" ref={root} className="hero" data-run={run} data-bug={Object.values(bugs).filter(Boolean).join(' ')}>
                <div className="container hero__in">
                    <div className="hero__text">
                        <h1>
                            <span className="visually-hidden">{profile.name}</span>
                            <span aria-hidden="true">
                                <span className="hero__word" data-part="name" data-side="right"><span data-piece>{FIRST.slice(0, -2)}</span><span data-piece>{FIRST.at(-2)}</span><span data-piece>{FIRST.at(-1)}</span></span>
                                {' '}<span className="hero__word">{LAST}</span>
                            </span>
                        </h1>
                        <p className="hero__role">{h.role}</p>
                        <p className="hero__lead" data-part="text" data-shape="under">{h.title.join(' ')}</p>
                        <div className="hero__cta">
                            <a href="#projects" className="btn btn--ink" data-part="button" data-shape="box" data-pad="7">{h.ctaWork}</a>
                            <a href={profile.cv} download className="btn">{t.contact.cv}<Download /></a>
                        </div>
                        <p className="hero__status">{s.status}</p>
                    </div>

                    <div className="hero__photo">
                        <div className="hero__figure">
                            <img src={profile.photo} alt={h.photoAlt} width="760" height="928" fetchPriority="high" />
                            <img className="hero__blur" src={profile.photoSmall} alt="" width="760" height="928" />
                            <span className="hero__face" data-part="photo" data-shape="ring" data-pad="0" />
                        </div>
                        {x.spots.map((label) => <span key={label} className="hero__spot" data-point={label} data-shape="ring" data-pad="0" />)}
                    </div>

                    <div className="report" role="group" aria-label={x.title}>
                        <p className="report__head"><strong>{x.title}</strong><span>{done}/{PARTS.length}</span></p>
                        <span className="report__bar" style={{ '--done': done / PARTS.length }} />
                        <ul>
                            {PARTS.map((id) => {
                                const row = rows[id] ?? {};
                                return <li key={id} data-state={row.state}><Tick />{x.rows[id]}<em>{row.state === 'bug' ? say(row.bug) : row.state === 'ok' ? (row.fixed ? x.fixed : x.passed) : ''}</em></li>;
                            })}
                        </ul>
                        <p className="report__sum" role="status">
                            {!sum ? x.running : sum.left ? x.left.replace('{n}', sum.left) : sum.found ? x.done.replace('{n}', sum.found).replace('{s}', sum.seconds.toLocaleString(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })) : x.clean}
                        </p>
                        <button type="button" className="btn" aria-disabled={!sum} onClick={smash}>{smashed ? x.again : x.smash}</button>
                    </div>
                </div>
            </section>

            {/* The four facts a recruiter scans for, right under the first screen. */}
            <dl ref={facts} className="container facts" aria-label={t.factsLabel}>
                {t.facts.map(([label, value]) => (
                    <div key={label} data-point="" data-shape="under" data-pad="10"><dt>{label}</dt><dd>{value.replaceAll(' · ', ', ')}</dd></div>
                ))}
            </dl>
        </>
    );
}
