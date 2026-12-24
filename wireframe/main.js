import { translations } from '../src/data/translations.js';
import { profile, projectLinks, sourceIds, skillGroups } from '../src/data/profile.js';
import { getCodeSnippets } from '../src/data/codeSnippets.jsx';
import logoSource from '../src/components/Logo.jsx?raw';
import portraitUrl from '../public/tegar.webp?inline';
import ambang from '../public/projects/ambang.jpg?inline';
import erteku from '../public/projects/erteku.jpg?inline';
import absensip from '../public/projects/absensip.jpg?inline';
import agentMine from '../public/projects/maulscorp.jpg?inline';
import cashflow from '../public/projects/cashflow.jpg?inline';
import { createScene } from './scene.js';

const SHOTS = { ambang, erteku, absensip, 'agent-mine': agentMine, cashflow };
// What a recruiter can open first, then the test suites, then coursework.
const ORDER = ['ambang', 'absensip', 'erteku', 'agent-mine', 'cashflow', 'cypress', 'playwright', 'k6', 'selenium', 'evermos', 'songketa'];
const SITE = 'https://tegarmaulana-portfolio.vercel.app';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

/* ---------- months: read from the job dates, so the slats follow the data ---------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today = new Date();
const thisMonth = today.getFullYear() * 12 + today.getMonth();
const spans = translations.en.experience.jobs.map((j) => {
  const found = [...j.date.matchAll(/([A-Z][a-z]{2}) (\d{4})/g)].map((m) => Number(m[2]) * 12 + MONTHS.indexOf(m[1]));
  return [found[0], found[1] ?? thisMonth];
});
const first = Math.min(...spans.map((s) => s[0]));
const COUNT = thisMonth - first + 2; // every month so far, plus the next one
const jobOf = Array.from({ length: COUNT }, (_, i) => spans.findIndex(([a, b]) => first + i >= a && first + i <= b));

/* ---------- copy that is new in this direction ---------- */
const NEW = {
  en: {
    note: `Each slat is one month since ${MONTHS[first % 12]} ${Math.floor(first / 12)}. Tall ones are jobs and programmes. The orange one is next month.`,
    approach: 'How I test a release', lead: 'Three gates, in this order. Scroll to send one release through them.',
    run: 'Sample run: cypress-e2e.cy.js, 2 passing, 0 failing, 4.1s', menu: 'Menu', close: 'Close', email: 'Email',
  },
  id: {
    note: `Satu bilah untuk tiap bulan sejak ${{ Feb: 'Feb', Aug: 'Agu' }[MONTHS[first % 12]] ?? MONTHS[first % 12]} ${Math.floor(first / 12)}. Yang tinggi adalah pekerjaan dan program. Yang oranye bulan depan.`,
    approach: 'Cara saya menguji sebuah rilis', lead: 'Tiga gerbang, berurutan. Gulir untuk mengirim satu rilis melewatinya.',
    run: 'Contoh run: cypress-e2e.cy.js, 2 lulus, 0 gagal, 4.1s', menu: 'Menu', close: 'Tutup', email: 'Email',
  },
};

let lang = store.get('lang') === 'id' ? 'id' : 'en';
const dict = () => translations[lang];
const items = () => ORDER.map((id) => dict().projects.items.find((p) => p.id === id));
const plain = (v) => v.replaceAll(' · ', ', ');

/* ---------- page ---------- */
const LOGO = Object.fromEntries([...logoSource.matchAll(/const (INK|CHECK) = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const logoSvg = `<svg viewBox="250 376 376 222" aria-hidden="true" focusable="false"><path d="${LOGO.INK}"/><path d="${LOGO.CHECK}"/></svg>`;

function page() {
  const t = dict(), n = NEW[lang], s = t.site, h = t.hero, c = t.contact;
  const links = ['experience', 'projects', 'about', 'contact'].map((id) => `<a href="#${id}">${t.nav[id]}</a>`).join('');
  const jobs = t.experience.jobs;
  return `
  <a class="skip" href="#main">Skip to content</a>
  <header class="nav">
    <a class="nav__brand" href="#top" aria-label="${t.nav.home}">${logoSvg}</a>
    <nav class="nav__links" id="menu" aria-label="Primary">${links}</nav>
    <div class="nav__tools">
      <button type="button" data-act="lang" aria-label="${t.lang.label}: ${lang === 'en' ? 'Bahasa Indonesia' : 'English'}">${lang === 'en' ? 'ID' : 'EN'}</button>
      <button type="button" data-act="theme" aria-label="${root.dataset.theme === 'dark' ? t.theme.toLight : t.theme.toDark}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2h5v12H2z" fill="currentColor"/><path d="M9.5 2.5h4v11h-4z" fill="none" stroke="currentColor"/></svg></button>
      <details class="dl"><summary>${t.nav.download}</summary><ul>
        <li><a href="${SITE}${encodeURI(profile.cv)}">${t.nav.downloads.cv.join(', ')}</a></li>
        <li><a href="${SITE}${profile.deckPdf}">${t.nav.downloads.deckPdf.join(', ')}</a></li>
        <li><a href="${SITE}${profile.deckPpt}">${t.nav.downloads.deckPpt.join(', ')}</a></li></ul></details>
      <button type="button" class="nav__menu" data-act="menu" aria-expanded="false" aria-controls="menu">${n.menu}</button>
    </div>
  </header>
  <main id="main">
    <section id="top" class="hero wrap">
      <div class="hero__text">
        <h1 aria-label="${profile.name}">${profile.name.split(' ').map((w) => `<span class="ln" aria-hidden="true"><span>${w}</span></span>`).join('')}</h1>
        <p class="hero__role">${h.role}</p>
        <p class="lead">${h.title.join(' ')}</p>
        <p class="acts"><a class="btn btn--ink" href="#projects">${h.ctaWork}</a><a class="btn" href="#contact">${h.ctaContact}</a></p>
      </div>
      <figure class="hero__fig">
        <div class="slot" data-slot="portrait"><img src="${portraitUrl}" alt="${h.photoAlt}" width="760" height="928" fetchpriority="high" /></div>
        <figcaption>${s.status}</figcaption>
      </figure>
      <dl class="facts" aria-label="${t.factsLabel}">${t.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${plain(v)}</dd></div>`).join('')}</dl>
    </section>

    <section id="experience" class="work wrap" aria-labelledby="work-h">
      <h2 id="work-h">${t.experience.title}</h2>
      <p class="work__note">${n.note}</p>
      <div class="months" data-slot="months" aria-hidden="true"></div>
      <div class="years" aria-hidden="true">${Array.from({ length: COUNT }, (_, i) => first + i).map((m, i) => (i === 0 || m % 12 === 0 ? `<span style="${i > COUNT - 4 ? 'right:0' : `left:${(i / COUNT) * 100}%`}">${Math.floor(m / 12)}</span>` : '')).join('')}</div>
      <ol class="jobs">${jobs.map((j, i) => `<li data-job="${i}" style="--col:${jobs.length - i}">
        <p class="when">${j.date}, ${j.location}</p><h3>${j.role}</h3><p class="where">${j.company}</p><p>${j.summary}</p></li>`).join('')}</ol>
    </section>

    <section id="approach" class="test" aria-labelledby="test-h"><div class="test__pin wrap">
      <div class="test__head"><h2 id="test-h">${n.approach}</h2><p class="lead">${n.lead}</p></div>
      <div class="gates" data-slot="gates" role="img" aria-label="${s.figure}"></div>
      <div class="test__steps"><ol>${s.gates.map(([name, line]) => `<li><h3>${name}</h3><p>${line}</p></li>`).join('')}</ol>
        <p class="run"><span>${n.run}</span><button type="button" class="link" data-code="cypress">${s.readCode}</button></p></div>
    </div></section>

    <section id="projects" class="shelf wrap" aria-labelledby="shelf-h">
      <h2 id="shelf-h">${t.projects.title}</h2>
      <ol class="rows">${items().map((p, i) => {
    const l = projectLinks[p.id] || {};
    const acts = [
      l.live && `<a class="link" href="${l.live}" target="_blank" rel="noopener noreferrer">${s.live}</a>`,
      l.code && `<a class="link" href="${l.code}" target="_blank" rel="noopener noreferrer">${s.code}</a>`,
      sourceIds.includes(p.id) && `<button type="button" class="link" data-code="${p.id}">${s.readCode}</button>`,
      SHOTS[p.id] && !l.code && `<span class="quiet">${s.private}</span>`,
    ].filter(Boolean).join('');
    return `<li data-project="${i}"><h3>${p.title}</h3><p class="what">${p.type}. ${p.tags.join(', ')}</p><p>${p.desc}</p>${acts && `<p class="acts">${acts}</p>`}<div class="slot slot--row" data-row="${i}"></div></li>`;
  }).join('')}</ol>
      <div class="shelf__side"><div class="slot slot--screen" data-slot="screen" role="img" aria-label=""></div></div>
    </section>

    <section id="about" class="about wrap" aria-labelledby="about-h">
      <h2 id="about-h">${t.about.title.join(' ')}</h2>
      <div class="line" data-slot="line" aria-hidden="true"></div>
      <div class="about__text"><p class="lead">${t.about.p1}</p><p>${t.about.p2}</p></div>
      <dl class="tools">${skillGroups.map((g) => `<div><dt>${t.skills.groups[g.key]}</dt><dd>${g.tools.map((x) => x.name).join(', ')}</dd></div>`).join('')}</dl>
    </section>

    <section id="contact" class="end" aria-labelledby="end-h"><div class="wrap end__in">
      <h2 id="end-h">${c.title[0]}</h2>
      <p class="lead">${c.title[1]} ${c.body}</p>
      <p class="end__mail"><a href="mailto:${profile.email}" data-slot="email">${profile.email}</a></p>
      <p class="acts"><button type="button" class="btn btn--paper" data-act="copy">${c.copy}</button><a class="btn btn--line" href="${SITE}${encodeURI(profile.cv)}">${c.cv}</a></p>
      <p class="end__status" role="status"></p>
      <footer><p>© ${today.getFullYear()} ${profile.name}, ${t.footer.place}</p>
        <p class="acts"><a class="link" href="${profile.linkedin}" target="_blank" rel="noopener noreferrer">${c.linkedin}</a><a class="link" href="${profile.github}" target="_blank" rel="noopener noreferrer">${c.github}</a><a class="link" href="${profile.whatsapp}" target="_blank" rel="noopener noreferrer">${c.whatsapp}</a></p></footer>
    </div></section>
  </main>`;
}

/* ---------- pictures the slats can carry ---------- */
const rgb = (() => { // tokens are oklch; the canvas turns them into numbers
  const g = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  return (name) => { g.fillStyle = getComputedStyle(root).getPropertyValue(name); g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
})();
const css = (name) => getComputedStyle(root).getPropertyValue(name);
const colors = () => ({ ink: rgb('--color-ink'), field: rgb('--color-field'), accent: rgb('--color-accent'), muted: rgb('--color-muted') });

const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
const cells = [document.createElement('canvas'), ...ORDER.map(() => document.createElement('canvas'))];
cells[0].width = 760; cells[0].height = 928;
cells.slice(1).forEach((c) => { c.width = 1000; c.height = 625; });
const images = {};

function paintPortrait() {
  const g = cells[0].getContext('2d');
  g.fillStyle = css('--color-field'); g.fillRect(0, 0, 760, 928);
  if (images.portrait) g.drawImage(images.portrait, 0, 0, 760, 928);
}
function paintProject(i) {
  const id = ORDER[i], g = cells[i + 1].getContext('2d');
  if (images[id]) { g.drawImage(images[id], 0, 0, 1000, 625); return; }
  if (sourceIds.includes(id)) { // the suite's own code, comments left out
    const file = getCodeSnippets(dict())[id];
    const lines = file.code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"""[\s\S]*?"""/g, '').split('\n').filter((l) => l.trim() && !/^\s*(\/\/|#)/.test(l));
    g.fillStyle = css('--color-ink'); g.fillRect(0, 0, 1000, 625);
    g.fillStyle = css('--color-paper');
    g.font = '500 22px Geist, sans-serif'; g.fillText(file.filename, 48, 62);
    g.font = '19px ui-monospace, "Cascadia Code", Consolas, monospace';
    lines.slice(0, 17).forEach((l, n) => { g.globalAlpha = 0.86; g.fillText(l.slice(0, 82), 48, 118 + n * 29); });
    g.globalAlpha = 1;
    return;
  }
  const p = dict().projects.items.find((x) => x.id === id); // no screenshot exists, so the card says what it was
  g.fillStyle = css('--color-field'); g.fillRect(0, 0, 1000, 625);
  g.fillStyle = css('--color-on-field');
  g.font = '500 24px Geist, sans-serif'; g.fillText(p.type, 56, 84);
  g.font = '84px "Hedvig Letters Serif", Georgia, serif';
  p.tags.forEach((tag, n) => g.fillText(tag, 52, 560 - (p.tags.length - 1 - n) * 96));
}
const paintAll = () => { paintPortrait(); ORDER.forEach((_, i) => paintProject(i)); };

/* ---------- layout the scene reads every frame ---------- */
let el = {};
function collect() {
  el = {
    slot: Object.fromEntries($$('[data-slot]').map((n) => [n.dataset.slot, n])),
    sections: ['experience', 'approach', 'projects', 'about', 'contact'].map((id) => document.getElementById(id)),
    rows: $$('[data-project]'), rowSlots: $$('[data-row]'), titles: $$('[data-project] h3'), jobs: $$('[data-job]'), steps: $$('.test__steps li'), run: $('.run'), nav: $('.nav'),
  };
  el.rowSlots.forEach((n, i) => n.append(cells[i + 1])); // phones: the same pictures stand in the rows
}
const rect = (n) => n.getBoundingClientRect();
const phone = matchMedia('(max-width: 60rem)');
const clamp = (v) => Math.min(1, Math.max(0, v));

function layout(project, s) {
  const H = innerHeight, test = rect(el.sections[1]), line = rect(el.slot.line), wall = rect(el.sections[4]);
  const gate = clamp((-test.top + H * 0.1) / (test.height - H));
  el.steps.forEach((n, i) => n.classList.toggle('is-open', gate > 0.24 + i * 0.255));
  el.run.classList.toggle('is-open', gate > 0.86);
  el.nav.classList.toggle('is-end', wall.top < 32);
  root.style.setProperty('--end', clamp((s - 4.74) / 0.16).toFixed(3));
  return {
    tops: el.sections.map((n) => rect(n).top),
    portrait: rect(el.slot.portrait), months: rect(el.slot.months), gates: rect(el.slot.gates), gate, line, wall,
    fall: clamp((0.8 * H - line.top) / (0.26 * H)),
    title: rect(el.titles[project]), markGap: phone.matches ? 9 : 22,
    screen: (i) => rect(phone.matches ? el.rowSlots[i] : el.slot.screen), email: rect(el.slot.email),
  };
}

/* ---------- start ---------- */
let scene = null, current = 0;
const setProject = (i) => {
  current = i;
  el.rows.forEach((n, k) => n.classList.toggle('is-on', k === i));
  el.slot.screen.setAttribute('aria-label', `${items()[i].title}, ${items()[i].type}`);
  scene?.show(i);
};
const nearest = (list, at) => list.reduce((best, n, i) => { const r = rect(n), d = Math.abs(r.top + r.height / 2 - at); return d < best[1] ? [i, d] : best; }, [0, Infinity])[0];

function render() {
  $('#app').innerHTML = page();
  collect();
  setProject(current);
}
root.dataset.theme = store.get('theme') === 'dark' ? 'dark' : 'light';
root.lang = lang;
root.classList.add('gl'); // set before the first paint so the text waits for the opening
paintAll();
render();

try {
  scene = createScene({
    canvas: $('#bars'), count: COUNT, cells, layout, jobOf, colors, reduced,
    logo: { paths: [LOGO.INK, LOGO.CHECK], view: [254.8, 382, 364.2, 212] },
    onIntro: (step) => root.classList.add(step === 'open' ? 'is-open' : 'is-done'),
  });
  if (reduced) root.classList.add('is-open', 'is-done');
} catch { // no WebGL: the page stands on its own with plain pictures
  root.classList.remove('gl');
  root.classList.add('no-gl', 'is-open', 'is-done');
  addEventListener('scroll', () => layout(current, 5), { passive: true });
}

const steps = [
  document.fonts.load('80px "Hedvig Letters Serif"').catch(() => { }),
  document.fonts.load('500 20px Geist').catch(() => { }),
  load(portraitUrl).then((im) => { images.portrait = im; paintPortrait(); scene?.refresh(0); }),
];
let done = 0;
steps.forEach((p) => p.then(() => scene?.loaded(++done / steps.length)));
Promise.all(steps).then(async () => {
  await Promise.all(Object.entries(SHOTS).map(async ([id, src]) => { images[id] = await load(src); }));
  ORDER.forEach((_, i) => { paintProject(i); scene?.refresh(i + 1); });
});

/* ---------- actions ---------- */
// Theme, language and code all change behind the same closing blind.
function blind(change) {
  if (reduced || !document.startViewTransition) { change(); return; }
  document.startViewTransition(change);
}
const showCode = (id) => {
  const f = getCodeSnippets(dict())[id], d = $('#code');
  d.innerHTML = `<header><h2 id="code-file">${f.filename}</h2><button type="button" class="btn" data-act="close">${NEW[lang].close}</button></header><pre tabindex="0"><code></code></pre>`;
  $('code', d).textContent = f.code;
  blind(() => { d.showModal(); });
};

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act], [data-code], .nav__links a');
  if (!e.target.closest('.dl')) $('.dl')?.removeAttribute('open');
  if (!b) return;
  if (b.dataset.code) return showCode(b.dataset.code);
  const menu = $('.nav__menu');
  if (b.matches('.nav__links a')) { el.nav.classList.remove('is-menu'); menu.setAttribute('aria-expanded', 'false'); return; }
  const act = b.dataset.act;
  if (act === 'menu') menu.setAttribute('aria-expanded', String(el.nav.classList.toggle('is-menu')));
  if (act === 'close') blind(() => $('#code').close());
  if (act === 'theme') blind(() => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', root.dataset.theme);
    b.setAttribute('aria-label', root.dataset.theme === 'dark' ? dict().theme.toLight : dict().theme.toDark);
    paintAll(); scene?.recolor();
  });
  if (act === 'lang') blind(() => {
    lang = lang === 'en' ? 'id' : 'en'; root.lang = lang; store.set('lang', lang);
    render(); paintAll(); scene?.recolor(); $('[data-act="lang"]').focus({ preventScroll: true });
  });
  if (act === 'copy') {
    const c = dict().contact, status = $('.end__status');
    try { await navigator.clipboard.writeText(profile.email); b.textContent = c.copied; status.textContent = ''; }
    catch { status.textContent = c.copyFailed; getSelection().selectAllChildren(el.slot.email); }
    scene?.highlight(1); root.classList.add('is-copied');
    setTimeout(() => { b.textContent = c.copy; scene?.highlight(0); root.classList.remove('is-copied'); }, 1900);
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('.dl')?.removeAttribute('open'); el.nav.classList.remove('is-menu'); $('.nav__menu').setAttribute('aria-expanded', 'false'); } });

// The row nearest the reading line picks the picture; the pointer or the keyboard may pick another.
addEventListener('scroll', () => {
  const at = innerHeight * (phone.matches ? 0.5 : 0.46), i = nearest(el.rows, at);
  if (i !== current) setProject(i);
  if (phone.matches) scene?.job(nearest(el.jobs, innerHeight * 0.6));
}, { passive: true });
const pick = (e) => {
  const row = e.target.closest?.('[data-project]'), job = e.target.closest?.('[data-job]');
  if (row) setProject(Number(row.dataset.project));
  if (job) scene?.job(Number(job.dataset.job));
};
addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') pick(e); });
addEventListener('focusin', pick);
addEventListener('pointermove', (e) => { // the months themselves answer too
  const r = rect(el.slot.months);
  if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) return;
  const j = jobOf[Math.floor(((e.clientX - r.left) / r.width) * COUNT)];
  if (j >= 0) scene?.job(j);
}, { passive: true });

if (import.meta.env.DEV) window.__scene = scene;
