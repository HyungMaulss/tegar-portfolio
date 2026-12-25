import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { projectLinks, sourceIds } from '../data/profile';
import { peek } from '../lib/progress';
import { place, useScene } from '../lib/scroll';
import CodeLink from './CodeLink';
import Rise from './Rise';
import './Projects.css';

// Finished products first (largest first), then the test suites, then coursework.
const PRODUCTS = ['ambang', 'absensip', 'erteku', 'agent-mine', 'cashflow'];

// The part of each suite worth showing: where it begins and how many lines.
const EXCERPTS = { cypress: ["it('should login", 7], k6: ['const loginRes = http.post', 7], playwright: ["test('successful login'", 7], selenium: ['page = LoginPage(driver)', 5] };

// How each picture is uncovered, `k` from 0 to 1: a window over it moves, and the picture moves the other way, so it
// stands still. From the left, as a growing circle, from the top, along a diagonal, and from the middle.
const SCANS = [
    (k) => [`translateX(${(k - 1) * 100}%)`, `translateX(${(1 - k) * 100}%)`],
    (k) => [`scale(${k})`, `scale(${1 / k})`],
    (k) => [`translateY(${(k - 1) * 100}%)`, `translateY(${(1 - k) * 100}%)`],
    (k) => [`rotate(-32deg) translateX(${(k - 1) * 100}%)`, `translateX(${(1 - k) * 120}%) rotate(32deg)`],
    (k) => [`scaleY(${k})`, `scaleY(${1 / k})`],
];

// Stands in, unseen, until the code is there. The first use of each letter of a font takes time: 25 to 50 ms for all of
// them, which is a hitch in the middle of a scroll and nothing while the page opens.
const GLYPHS = [String.fromCharCode(...Array.from({ length: 94 }, (_, i) => i + 33))];

// A product is a sheet. Each one comes up over the last, and its picture is scanned from wireframe to finished on the way.
function Sheet({ item, index }) {
    const { t } = useLanguage();
    const s = t.site;
    const ref = useRef(null);
    const { live, code, shot } = projectLinks[item.id];
    const to = live || code;
    const img = <span className="shot__scan"><img src={shot} alt="" width="1440" height="900" decoding="async" loading={index ? 'lazy' : undefined} /></span>;

    useScene(ref, 1, 0.22, (p, el) => {
        const scan = el.querySelector('.shot__scan'), k = Math.min(1, Math.max(0.02, (p - 0.2) / 0.75));
        const [view, picture] = p > 0 && k < 1 ? SCANS[index](k) : ['', '']; // below the screen it is whole, or it would never load
        scan.classList.toggle('is-scanning', !!view);
        place(scan, view); place(scan.firstChild, picture);
        if (el.previousElementSibling) place(el.previousElementSibling, p > 0 ? `scale(${1 - p * 0.045})` : '');
    });
    // A link can take the focus while its sheet lies under the next one: go back to where the sheet is on top.
    const uncover = ({ currentTarget: el }) => {
        const next = el.nextElementSibling;
        if (!next || next.getBoundingClientRect().top > el.getBoundingClientRect().top + el.offsetHeight * 0.8) return;
        const list = el.parentElement, i = [...list.children].indexOf(el);
        const step = el.offsetHeight + parseFloat(getComputedStyle(list).rowGap);
        window.scrollTo({ top: scrollY + list.getBoundingClientRect().top + i * step - parseFloat(getComputedStyle(el).top), behavior: 'smooth' });
    };

    return (
        <li ref={ref} className="shot" onFocus={uncover}>
            <div className="shot__img">
                {/* The picture repeats the text link beside it, so only the pointer needs it. */}
                {to
                    ? <a className="shot__pic" href={to} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" data-point={live ? s.live : s.code} data-shape="lens">{img}</a>
                    : <div className="shot__pic" data-point={s.private} data-shape="lens">{img}</div>}
            </div>
            <div className="shot__text">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <p className="shot__meta">{item.type}. {item.tags.join(', ')}</p>
                <p className="shot__links">
                    {live && <a href={live} target="_blank" rel="noopener noreferrer" className="link">{s.live}<span className="visually-hidden">: {item.title}</span></a>}
                    {code
                        ? <a href={code} target="_blank" rel="noopener noreferrer" className="link">{s.code}<span className="visually-hidden">: {item.title}</span></a>
                        : <span className="shot__private">{s.private}</span>}
                </p>
            </div>
        </li>
    );
}

// A test suite, with the first lines of its real code typing themselves as the reader scrolls.
function Suite({ item, lines }) {
    const { t } = useLanguage();
    const ref = useRef(null);
    useScene(ref, 0.86, 0.36, (p, el) => el.querySelectorAll('.suite__code i').forEach((line, i, all) => line.style.setProperty('--q', Math.min(1, Math.max(0, p * all.length - i)))));

    return (
        <li ref={ref} data-point="" data-shape="box" data-pad="5">
            <CodeLink id={item.id} className="suite fill">
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
                <em><span>{t.site.readCode}</span><span aria-hidden="true">{t.site.runCode}</span></em>
                <code className="suite__code" aria-hidden="true">{lines.map((l, i) => <i key={i}><span>{l}</span></i>)}</code>
            </CodeLink>
        </li>
    );
}

export default function Projects() {
    const { t } = useLanguage();
    const p = t.projects;
    const s = t.site;
    const find = (id) => p.items.find((i) => i.id === id);
    const course = p.items.filter((i) => !PRODUCTS.includes(i.id) && !sourceIds.includes(i.id));

    const suites = useRef(null);
    const [code, setCode] = useState(null);
    useEffect(() => { // the code is a chunk of its own: fetch it when the reader gets near
        const near = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            near.disconnect();
            import('../data/codeSnippets').then((m) => setCode(m.getCodeSnippets(t)), () => {});
        }, { rootMargin: '1200px' });
        near.observe(suites.current);
        return () => near.disconnect();
    }, [t]);

    return (
        <section id="projects" className="section" aria-labelledby="projects-h">
            <div className="container">
                <h2 id="projects-h"><Rise text={s.projects} how="cross" /></h2>

                <ul className="shots">{PRODUCTS.map(find).map((item, i) => <Sheet key={item.id} item={item} index={i} />)}</ul>

                <div ref={suites} className="suites">
                    <h3 className="suites__head"><Rise text={s.suites} /></h3>
                    <p>{p.note}</p>
                    <ul className="suites__list">
                        {sourceIds.map(find).map((item) => <Suite key={item.id} item={item} lines={code ? peek(code[item.id].code, ...EXCERPTS[item.id]) : GLYPHS} />)}
                    </ul>
                    <div className="suites__course">
                        <h3>{s.course}</h3>
                        {course.map((item) => <p key={item.id}><strong>{item.title}.</strong> {item.desc}</p>)}
                    </div>
                </div>
            </div>
        </section>
    );
}
