// Builds the portfolio deck from the same data the website renders, in the site's look:
//   public/Tegar-Maulana-Portfolio.pptx   editable, in Arial so it looks the same on every computer
//   public/Tegar-Maulana-Portfolio.pdf    the same slides in the site's own font, printed by Edge or Chrome
// Run: npm run resume   (again after editing src/data/*)
//
// The slides are described once, as shapes in inches. toPptx and toHtml at the end each draw that description.
import pptxgen from 'pptxgenjs';
import JSZip from 'jszip';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { translations } from '../src/data/translations.js';
import { profile, projectLinks, skillGroups, sourceIds } from '../src/data/profile.js';

const t = translations.en, d = t.demo;
const SITE = 'https://tegarmaulana-portfolio.vercel.app';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = here('../public/Tegar-Maulana-Portfolio');
const W = 13.333, H = 7.5, M = 0.7;

// The site's light theme (src/tokens.css) as [theme slot in PowerPoint, colour]. Green is passed, orange is found.
const COLOR = {
    navy: ['tx1', '162644'], white: ['bg1', 'FBFDFE'], muted: ['tx2', '526078'], field: ['bg2', 'E9ECF0'],
    green: ['accent1', '03A454'], orange: ['accent2', 'F67F2F'], fieldOk: ['accent3', 'D6ECDD'], fieldBug: ['accent4', 'FDE4D6'],
    rule: ['accent5', 'D9DEE4'], onNavy: ['accent6', 'B4BBC7'],
};
const bare = (url) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
const plain = (value) => value.replaceAll(' · ', ', ');

// ---------- the pieces ----------
// Every kind of slide has its title in one place; it becomes a real title placeholder and a real heading.
const LAYOUT = {
    Cover: { bg: 'fieldOk', logo: 'logo-ink', page: 'muted', title: { x: M, y: 1.7, w: 5.2, h: 2.2, size: 64, color: 'navy', line: 0.92 } },
    Page: { bg: 'white', logo: 'logo-ink', page: 'muted', title: { x: M, y: 1.12, w: 11.9, h: 0.7, size: 36, color: 'navy', line: 0.98 } },
    Close: { bg: 'navy', logo: 'logo-sky', page: 'onNavy', title: { x: M, y: 1.5, w: 11.9, h: 1.7, size: 48, color: 'white', line: 1 } },
};
const deck = [];
let items;
const slide = (layout, title, extra = {}) => { items = []; deck.push({ layout, title, extra, items }); };
const add = (kind, x, y, w, h, more) => items.push({ kind, x, y, w, h, ...more });
// `value` is a string or a list of runs: { text, color, bold, href, br }.
const text = (value, x, y, w, h, size, more = {}) => add('text', x, y, w, h, { value, size, color: 'navy', ...more });
const box = (x, y, w, h, fill, more = {}) => add('box', x, y, w, h, { fill, r: 0.16, ...more });
const image = (file, x, y, w, h, alt, more = {}) => add('image', x, y, w, h, { file, alt, ...more });
const line = (x, y, w, color = 'rule', h = 0) => add('path', x, y, w, h, { points: [[0, 0], [w, h]], color, weight: 1 });
const link = (label, href) => [{ text: label, href }];

const tick = (x, y, state = 'ok', s = 0.24) => {
    add('oval', x, y, s, s, state === 'ok' ? { fill: 'green' } : state === 'bug' ? { fill: 'orange' } : { stroke: 'muted' });
    if (state === 'ok') add('path', x, y, s, s, { points: [[0.29, 0.52], [0.43, 0.66], [0.71, 0.36]].map((p) => p.map((v) => v * s)), color: 'white', weight: 1.75 });
    if (state === 'bug') { add('path', x, y, s, s, { points: [[0.5, 0.27], [0.5, 0.55]].map((p) => p.map((v) => v * s)), color: 'navy', weight: 1.75 }); add('oval', x + s * 0.44, y + s * 0.67, s * 0.12, s * 0.12, { fill: 'navy' }); }
};
// The inspection frame of the site. Its corners carry the same names on every slide, so Morph moves them from find to find.
const frame = (x, y, w, h, color = 'green', label) => {
    const s = 0.3, r = 0.12;
    [[x, y, 0, 0], [x + w - s, y, 1, 0], [x, y + h - s, 0, 1], [x + w - s, y + h - s, 1, 1]].forEach(([cx, cy, right, low], i) => {
        const at = (px, py) => [right ? s - px : px, low ? s - py : py];
        add('path', cx, cy, s, s, { points: [at(0, s), at(0, r), [...at(r, 0), ...at(0, 0)], at(s, 0)], color, weight: 2.25, name: `!!corner-${i + 1}` });
    });
    if (label) { const lw = 0.3 + label.length * 0.092; box(x + w - lw, y + h + 0.1, lw, 0.32, color, { r: 0.07 }); text(label, x + w - lw, y + h + 0.1, lw, 0.32, 12, { bold: true, align: 'center', valign: 'middle' }); }
};
const shot = (file, alt, x, y, w, framed) => {
    const h = w * 0.625, r = h * 0.036;
    image(file, x, y, w, h, `Screenshot of ${alt}`, { r });
    box(x, y, w, h, undefined, { r, stroke: 'rule' });
    if (framed) frame(x - 0.14, y - 0.14, w + 0.28, h + 0.28);
};
const project = (id) => ({ ...t.projects.items.find((p) => p.id === id), ...projectLinks[id] });
const outside = (p) => [p.live && { text: t.site.live, href: p.live }, p.code ? { text: t.site.code, href: p.code } : { text: t.site.private, color: 'muted' }].filter(Boolean)
    .flatMap((run, i) => (i ? [{ text: '     ' }, run] : [run]));

// ---------- 1. Cover: the first screen after its test has passed ----------
slide('Cover', profile.name.split(' ').map((word, i) => ({ text: word, br: i === 0 })));
frame(M - 0.24, 1.62, 4.05, 2.3);
text(t.hero.role, M, 4.2, 5, 0.42, 21, { bold: true });
text(t.hero.title.join(' '), M, 4.72, 4.6, 0.8, 16, { line: 1.15 });
text(link(profile.email, `mailto:${profile.email}`), M, 6.35, 4.6, 0.28, 12);
text(link(bare(SITE), SITE), M, 6.66, 4.6, 0.28, 12);
text(t.site.status, 8.6, 0.5, W - M - 8.6, 0.35, 12, { align: 'right', valign: 'middle' });
image('portrait.png', 4.95, 0.62, 5.64, 6.88, t.hero.photoAlt);
{
    const list = t.hero.checklist, x = 9.25, y = 3.72;
    box(x, y, W - M - x, 3.12, 'white', { shadow: true });
    text(list.title, x + 0.28, y + 0.24, 2, 0.3, 13, { bold: true, valign: 'middle' });
    text(list.progress, x + 1.9, y + 0.24, W - M - x - 2.18, 0.3, 11, { color: 'muted', align: 'right', valign: 'middle' });
    [...list.items.map(([label]) => [label, 'ok']), [list.next, 'todo']].forEach(([label, state], i) => {
        tick(x + 0.28, y + 0.76 + i * 0.44, state);
        text(label, x + 0.64, y + 0.73 + i * 0.44, W - M - x - 0.8, 0.3, 12, { valign: 'middle' });
    });
}

// ---------- 2. About ----------
slide('Page', [{ text: t.about.title[0], br: true }, { text: t.about.title[1] }], { h: 1.3 });
frame(M - 0.18, 1.8, 3.8, 0.62, 'orange');
text(t.about.p1, M, 3.1, 5.8, 2.1, 16, { line: 1.2 });
text(t.about.p2, M, 5.45, 5.8, 1.2, 16, { line: 1.2, color: 'muted' });
box(7.1, 2.95, W - M - 7.1, 3.75, 'field');
t.facts.forEach(([label, value], i) => {
    text(label, 7.45, 3.25 + i * 0.85, 4.9, 0.25, 12, { color: 'muted' });
    text(plain(value), 7.45, 3.51 + i * 0.85, 5, 0.3, 14, { bold: true });
});

// ---------- 3. Experience: the dated list with its rail ----------
slide('Page', t.site.work);
{
    const top = 2.25, row = 1.2, jobs = t.experience.jobs;
    line(M + 0.12, top + 0.15, 0, 'green', row * (jobs.length - 1));
    jobs.forEach((job, i) => {
        const y = top + i * row;
        tick(M, y + 0.03, 'ok');
        text(job.date, 1.2, y + 0.02, 2.05, 0.3, 12, { bold: true });
        text(job.location, 1.2, y + 0.3, 2.05, 0.26, 12, { color: 'muted' });
        text(job.role, 3.3, y - 0.03, 3.5, 0.36, 18, { bold: true });
        text(job.company, 3.3, y + 0.33, 3.5, 0.3, 13, { color: 'muted' });
        text(job.summary, 6.85, y, W - M - 6.85, 0.55, 14, { line: 1 });
        text(job.tags.join(', '), 6.85, y + 0.56, W - M - 6.85, 0.26, 12, { color: 'muted' });
    });
    frame(M - 0.22, top - 0.24, W - 2 * M + 0.44, row - 0.04);
}

// ---------- 4. How I test: the site's shop example, one picture for each round ----------
slide('Page', t.site.approach);
text(t.site.approachLead, M, 1.85, 11, 0.32, 16, { color: 'muted' });
{
    const w = 3.75, gap = (W - 2 * M - 3 * w) / 2, y = 2.55, unit = 'Rp45,000';
    const [, [, right], [, wrong]] = d.rows;
    t.site.gates.forEach(([name, body], i) => {
        const x = M + i * (w + gap), cx = x + 0.3, cw = w - 0.6, ix = cx + 0.24, iw = cw - 0.48, cy = y + 0.3;
        box(x, y, w, 2.85, ['fieldBug', 'field', 'fieldOk'][i]);
        box(cx, cy, cw, 2.25, 'white', { shadow: true });
        const pair = (label, value, py, size = 13, bold = false) => { text(label, ix, py, iw, 0.32, 13, { color: 'muted', valign: 'middle' }); text(value, ix, py, iw, 0.32, size, { align: 'right', valign: 'middle', bold }); };
        if (i === 0) {
            text(d.cart, ix, cy + 0.2, iw, 0.3, 14, { bold: true });
            pair(d.item, `2 × ${unit}`, cy + 0.62);
            line(ix, cy + 1.08, iw);
            pair(d.total, wrong, cy + 1.27, 18, true);
            frame(cx + cw - 1.62, cy + 1.2, 1.5, 0.46, 'orange', d.should.replace('{n}', right));
        } else if (i === 1) {
            tick(ix, cy + 0.22, 'bug');
            text(d.server, ix + 0.34, cy + 0.2, iw, 0.3, 14, { bold: true });
            pair(d.asked, `2 × ${unit}`, cy + 0.62);
            pair(d.answered, wrong, cy + 0.96, 13, true);
            text(d.cause, ix, cy + 1.44, iw, 0.6, 13, { line: 1.05 });
        } else {
            d.checks.forEach((label, n) => { tick(ix, cy + 0.23 + n * 0.36, 'ok', 0.22); text(label, ix + 0.34, cy + 0.19 + n * 0.36, iw - 0.34, 0.3, 13, { valign: 'middle' }); });
            text(d.ready, ix, cy + 1.75, iw, 0.32, 15, { bold: true });
        }
        text(name, x, y + 3.05, w, 0.36, 18, { bold: true });
        text(body, x, y + 3.45, w, 0.85, 14, { color: 'muted', line: 1.05 });
    });
}

// ---------- 5 and 6. Products, as the site shows them ----------
slide('Page', t.site.projects);
['ambang', 'absensip'].map(project).forEach((p, i) => {
    const w = 5.6, x = i ? W - M - w : M, y = 2.02;
    shot(`../../public${p.shot}`, p.title, x, y, w, i === 0);
    text(p.title, x, y + 3.78, 2.6, 0.4, 20, { bold: true, valign: 'middle' });
    text(outside(p), x + 2.4, y + 3.78, w - 2.4, 0.4, 12, { align: 'right', valign: 'middle' });
    text(p.desc, x, y + 4.2, w, 0.55, 14, { line: 1 });
    text(`${p.type}. ${p.tags.join(', ')}`, x, y + 4.74, w, 0.26, 12, { color: 'muted' });
});

slide('Page', t.site.projects);
['erteku', 'agent-mine', 'cashflow'].map(project).forEach((p, i) => {
    const w = 3.75, x = M + i * (w + (W - 2 * M - 3 * w) / 2), y = 2.02;
    shot(`../../public${p.shot}`, p.title, x, y, w, i === 1);
    text(p.title, x, y + 2.62, w, 0.4, 20, { bold: true });
    text(p.desc, x, y + 3.06, w, 0.95, 14, { line: 1 });
    text(`${p.type}. ${p.tags.join(', ')}`, x, y + 3.94, w, 0.45, 12, { color: 'muted', line: 1 });
    text(outside(p), x, y + 4.46, w, 0.3, 12);
});

// ---------- 7. Test code ----------
slide('Page', t.site.suites);
{
    const w = 5.78, y = 2.02, x = M + w + 0.6, rw = W - M - x, suites = t.projects.items.filter((p) => sourceIds.includes(p.id));
    shot('code.jpg', 'the Cypress test code on the portfolio site', M, y, w, true);
    suites.forEach((p, i) => {
        const ry = y + i * 0.97;
        text(p.title, x, ry, 3.9, 0.34, 17, { bold: true });
        text(link(t.site.readCode, `${SITE}/code/${p.id}`), x + 3.9, ry, rw - 3.9, 0.34, 12, { align: 'right', valign: 'middle' });
        text(p.desc, x, ry + 0.35, rw, 0.5, 14, { color: 'muted', line: 1 });
    });
    text(t.site.course, M, 6.02, w, 0.28, 12, { color: 'muted' });
    t.projects.items.filter((p) => ['evermos', 'songketa'].includes(p.id)).forEach((p, i) => {
        const cx = i ? x : M, cw = i ? rw : w;
        text(p.title, cx, 6.3, cw, 0.3, 14, { bold: true });
        text(p.desc, cx, 6.6, cw - (i ? 0.7 : 0), 0.45, 12, { color: 'muted', line: 1 });
    });
}

// ---------- 8. Toolbox ----------
slide('Page', t.about.toolbox);
skillGroups.forEach((group, i) => {
    const w = 2.8, x = M + i * (w + (W - 2 * M - 4 * w) / 3);
    box(x, 2.1, w, 4.45, 'field');
    text(t.skills.groups[group.key], x + 0.3, 2.4, w - 0.5, 0.3, 14, { color: 'muted' });
    group.tools.forEach((tool, n) => text(tool.name, x + 0.3, 2.86 + n * 0.56, w - 0.4, 0.4, 17, { bold: true, valign: 'middle' }));
    if (group.key === 'automation') frame(x - 0.14, 1.96, w + 0.28, 4.73);
});

// ---------- 9. Contact ----------
slide('Close', [{ text: t.contact.title[0], br: true }, { text: t.contact.title[1], color: 'green' }]);
text(t.contact.body, M, 3.35, 8, 0.4, 18, { color: 'onNavy' });
text([{ text: profile.email, href: `mailto:${profile.email}`, color: 'white' }], M, 4.3, 8.2, 0.7, 34, { bold: true, color: 'white', valign: 'middle' });
frame(M - 0.24, 4.18, 7.1, 0.94);
[[t.contact.linkedin, bare(profile.linkedin), profile.linkedin], [t.contact.github, bare(profile.github), profile.github], [t.contact.whatsapp, profile.phone, profile.whatsapp], [t.nav.deck, bare(SITE), SITE]].forEach(([label, value, href], i) => {
    const x = M + [0, 3.1, 5.85, 8.35][i];
    text(label, x, 5.85, 3, 0.28, 12, { color: 'onNavy' });
    text([{ text: value, href, color: 'white' }], x, 6.13, i === 3 ? 3.6 : 3, 0.34, 13, { bold: true, color: 'white' });
});

// ---------- PowerPoint ----------
const data = (file) => `image/${file.endsWith('.jpg') ? 'jpeg' : 'png'};base64,${readFileSync(here(`./assets/${file}`)).toString('base64')}`;
const slot = (name) => COLOR[name][0], hex = (name) => COLOR[name][1];
const LOGO = { x: M, y: 0.42, w: 0.78, h: 0.48 }, PAGE = { x: W - M - 1, y: 6.98, w: 1, h: 0.25 };

async function toPptx() {
    const pres = new pptxgen();
    pres.layout = 'LAYOUT_WIDE';
    pres.author = profile.name;
    pres.title = `${profile.name} | QA Engineer`;
    pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
    const words = (value) => (typeof value === 'string' ? value : value.map((run) => ({ text: run.text, options: { ...(run.color && { color: slot(run.color) }), ...(run.br && { breakLine: true }), ...(run.href && { hyperlink: { url: run.href }, color: slot(run.color ?? 'navy') }) } })));
    for (const [title, l] of Object.entries(LAYOUT)) pres.defineSlideMaster({
        title, background: { color: slot(l.bg) },
        objects: [
            { image: { data: data(`${l.logo}.png`), ...LOGO, altText: 'TM logo' } },
            { placeholder: { options: { name: 'title', type: 'title', x: l.title.x, y: l.title.y, w: l.title.w, h: l.title.h, margin: 0, align: 'left', valign: 'top', fontSize: l.title.size, bold: true, color: slot(l.title.color), lineSpacingMultiple: l.title.line }, text: '' } },
        ],
        slideNumber: { ...PAGE, margin: 0, fontSize: 10, color: slot(l.page), align: 'right' },
    });
    for (const s of deck) {
        const page = pres.addSlide({ masterName: s.layout });
        page.addText(words(s.title), { placeholder: 'title', objectName: '!!title' });
        for (const o of s.items) {
            const at = { x: o.x, y: o.y, w: o.w, h: o.h, ...(o.name && { objectName: o.name }) };
            if (o.kind === 'text') page.addText(words(o.value), { ...at, margin: 0, isTextBox: true, fontSize: o.size, bold: !!o.bold, color: slot(o.color), align: o.align ?? 'left', valign: o.valign ?? 'top', lineSpacingMultiple: o.line ?? 1 });
            if (o.kind === 'image') page.addImage({ ...at, data: data(o.file), altText: o.alt });
            if (o.kind === 'oval' || o.kind === 'box') page.addShape(o.kind === 'oval' ? pres.shapes.OVAL : pres.shapes.ROUNDED_RECTANGLE, { ...at, ...(o.r && { rectRadius: o.r }), ...(o.fill && { fill: { color: slot(o.fill) } }), ...(o.stroke && { line: { color: slot(o.stroke), width: 1 } }), ...(o.shadow && { shadow: { type: 'outer', angle: 90, blur: 18, offset: 5, color: hex('navy'), opacity: 0.16 } }) });
            if (o.kind === 'path') page.addShape(pres.shapes.CUSTOM_GEOMETRY, { ...at, line: { color: slot(o.color), width: o.weight }, points: o.points.map(([x, y, x1, y1], i) => (x1 === undefined ? { x, y, moveTo: i === 0 } : { x, y, curve: { type: 'quadratic', x1, y1 } })) });
        }
    }

    const MORPH = '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
        + '<mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">'
        + '<p:transition spd="slow"><p159:morph option="byObject"/></p:transition></mc:Choice>'
        + '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>';
    const theme = { dk1: 'navy', lt1: 'white', dk2: 'muted', lt2: 'field', accent1: 'green', accent2: 'orange', accent3: 'fieldOk', accent4: 'fieldBug', accent5: 'rule', accent6: 'onNavy', hlink: 'navy', folHlink: 'navy' };
    const scheme = `<a:clrScheme name="Portfolio">${Object.entries(theme).map(([k, v]) => `<a:${k}><a:srgbClr val="${hex(v)}"/></a:${k}>`).join('')}</a:clrScheme>`;
    // What pptxgenjs cannot write: theme colours, Morph, round line ends, rounded pictures.
    const finish = (name, xml) => {
        if (/^ppt\/theme\/theme\d+\.xml$/.test(name)) return xml.replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, scheme);
        if (!/^ppt\/slides\/slide\d+\.xml$/.test(name)) return xml;
        if (!xml.includes('</p:clrMapOvr>')) throw new Error(`${name}: no clrMapOvr to anchor the transition`);
        return xml
            // pptxgenjs repeats <a:pPr> before every styled run; PowerPoint accepts it only at the start of a paragraph.
            .replace(/<\/a:r><a:pPr\b[^>]*?(?:\/>|>.*?<\/a:pPr>)(?=<a:r>)/g, '</a:r>')
            .replace(/<a:ln w="(\d+)">/g, '<a:ln w="$1" cap="rnd">')
            .replace(/<p:pic>.*?<\/p:pic>/gs, (pic) => (pic.includes('descr="Screenshot') ? pic.replace(/<a:prstGeom prst="rect">\s*<a:avLst\/>\s*<\/a:prstGeom>/, '<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 3600"/></a:avLst></a:prstGeom>') : pic))
            .replace('</p:clrMapOvr>', `</p:clrMapOvr>${MORPH}`); // must come right after clrMapOvr
    };
    const zip = await JSZip.loadAsync(await pres.write({ outputType: 'nodebuffer' })), out = new JSZip();
    // Files only: folder entries make the deck fail to open from some cloud drives.
    for (const [name, entry] of Object.entries(zip.files)) if (!entry.dir) {
        out.file(name, name.endsWith('.xml') ? finish(name, await entry.async('string')) : await entry.async('nodebuffer'), { createFolders: false });
    }
    writeFileSync(`${OUT}.pptx`, await out.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

// ---------- PDF ----------
function toHtml() {
    const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const c = (name) => `#${hex(name)}`, at = (o) => `left:${o.x}in;top:${o.y}in;width:${o.w}in;height:${o.h}in;`;
    const words = (value) => (typeof value === 'string' ? esc(value) : value.map((run) => {
        const style = run.color ? ` style="color:${c(run.color)}"` : '';
        return `${run.href ? `<a href="${esc(run.href)}"${style}>${esc(run.text)}</a>` : `<span${style}>${esc(run.text)}</span>`}${run.br ? '<br>' : ''}`;
    }).join(''));
    const block = (tag, o, value) => `<${tag} class="t" style="${at(o)}font-size:${o.size}pt;color:${c(o.color)};line-height:${1.2 * (o.line ?? 1)};text-align:${o.align ?? 'left'};align-content:${o.valign === 'middle' ? 'center' : 'start'};${o.bold ? 'font-weight:600;' : ''}${o.size > 24 ? 'letter-spacing:-0.025em;' : ''}">${words(value)}</${tag}>`;
    const draw = (o) => {
        if (o.kind === 'text') return block('p', o, o.value);
        if (o.kind === 'image') return `<img style="${at(o)}border-radius:${o.r ?? 0}in" src="data:${data(o.file)}" alt="${esc(o.alt)}">`;
        if (o.kind === 'path') return `<svg style="${at({ ...o, w: o.w || 0.01, h: o.h || 0.01 })}" viewBox="0 0 ${o.w || 0.01} ${o.h || 0.01}" aria-hidden="true"><path fill="none" stroke="${c(o.color)}" stroke-width="${o.weight / 72}" stroke-linecap="round" stroke-linejoin="round" d="${o.points.map(([x, y, x1, y1], i) => (x1 === undefined ? `${i ? 'L' : 'M'}${x} ${y}` : `Q${x1} ${y1} ${x} ${y}`)).join('')}"/></svg>`;
        return `<div style="${at(o)}border-radius:${o.kind === 'oval' ? '50%' : `${o.r}in`};${o.fill ? `background:${c(o.fill)};` : ''}${o.stroke ? `border:1pt solid ${c(o.stroke)};` : ''}${o.shadow ? `box-shadow:0 5pt 18pt ${c('navy')}29;` : ''}"></div>`;
    };
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(profile.name)} | QA Engineer</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400..800&display=swap">
<style>@page{size:${W}in ${H}in;margin:0}*{box-sizing:border-box;margin:0;-webkit-print-color-adjust:exact}body{font-family:Onest,Arial,sans-serif}
section{position:relative;width:${W}in;height:${H}in;overflow:hidden;break-after:page}section:last-child{break-after:auto}
section>*{position:absolute}svg{overflow:visible}.t{white-space:pre-wrap;font-weight:400}a{color:inherit;text-underline-offset:.22em;text-decoration-thickness:.06em}</style></head><body>
${deck.map((s, i) => { const l = LAYOUT[s.layout]; return `<section style="background:${c(l.bg)}">${draw({ kind: 'image', file: `${l.logo}.png`, alt: 'TM logo', ...LOGO })}${block(i ? 'h2' : 'h1', { ...l.title, ...s.extra, bold: true }, s.title)}${s.items.map(draw).join('')}${draw({ kind: 'text', value: String(i + 1), ...PAGE, size: 10, color: l.page, align: 'right' })}</section>`; }).join('\n')}</body></html>`;
}

function toPdf() {
    const browser = [process.env.CHROME_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
    if (!browser) throw new Error('The PDF needs Edge or Chrome. Set CHROME_PATH to one.');
    const dir = mkdtempSync(join(tmpdir(), 'deck-')), page = join(dir, 'deck.html');
    try {
        writeFileSync(page, toHtml());
        if (process.argv[2]) writeFileSync(process.argv[2], toHtml()); // a copy to look at in a browser
        execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(dir, 'profile')}`, '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${OUT}.pdf`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 60000 });
    } finally {
        rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    }
}

await toPptx();
toPdf();
for (const type of ['pptx', 'pdf']) console.log(`wrote public/Tegar-Maulana-Portfolio.${type}, ${deck.length} slides, ${Math.round(statSync(`${OUT}.${type}`).size / 1024)} kB`);
