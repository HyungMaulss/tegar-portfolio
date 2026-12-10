import { useEffect, useRef, useState } from 'react';

const FACE = '"Hedvig Letters Serif"';

// The name set on its construction guides. Every guide is measured from the loaded font, never assumed:
// the readouts are the face's own proportions in units of 1000 (read once at a 1000px size), and each
// guide sits on its line's real baseline, measured again whenever the name changes size.
export default function Wordmark({ name, labels }) {
    const ref = useRef(null);
    const [g, setG] = useState(null);
    const [probe, setProbe] = useState(null);

    useEffect(() => {
        const box = ref.current;
        if (!box) return undefined;
        let live = true;
        let units = null;

        const measure = () => {
            if (!live || !units) return;
            const size = parseFloat(getComputedStyle(box.querySelector('h1')).fontSize);
            const top = box.getBoundingClientRect().top;
            const bases = [...box.querySelectorAll('.wm__base')].map((b) => b.getBoundingClientRect().top - top);
            setG({ size, bases, ...units });
        };

        // Wait for the face itself, not just "fonts ready", or the fallback face gets measured.
        document.fonts.load(`400 100px ${FACE}`).then(() => {
            const ctx = document.createElement('canvas').getContext('2d');
            ctx.font = `400 1000px ${FACE}, Georgia, serif`;
            const m = (s, k) => Math.round(ctx.measureText(s)[k]);
            units = { cap: m('H', 'actualBoundingBoxAscent'), x: m('x', 'actualBoundingBoxAscent'), desc: m('g', 'actualBoundingBoxDescent') };
            measure();
        });
        const ro = new ResizeObserver(measure);
        ro.observe(box);
        return () => { live = false; ro.disconnect(); };
    }, []);

    function measureLetter(e) {
        const box = ref.current, el = e.target.closest('[data-ch]');
        if (!box || !el || !g) return;
        const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
        setProbe({ ch: el.dataset.ch, left: r.left - b.left, width: r.width, line: Number(el.dataset.line), units: Math.round((r.width / g.size) * 1000) });
    }

    const lines = name.split(' ');
    const px = (u) => (u / 1000) * (g?.size || 0);
    // [y, readout, where the readout sits]; the second line repeats its baseline and x-height without readouts
    const guides = g ? [
        [g.bases[0] - px(g.cap), `${labels.cap} ${g.cap}`, 'above'],
        [g.bases[0] - px(g.x), `${labels.x} ${g.x}`, 'below'],
        [g.bases[0], `${labels.base} 0`, 'above'],
        [g.bases[0] + px(g.desc), `${labels.desc} -${g.desc}`, 'below'],
        [g.bases[1] - px(g.x), '', 'none'],
        [g.bases[1], '', 'none'],
    ] : [];

    return (
        <div className="wm" ref={ref} onPointerMove={measureLetter} onPointerLeave={() => setProbe(null)}>
            <div className="wm__guides" aria-hidden="true">
                {guides.map(([y, label, at], i) => (
                    <div key={i} className={`wm__guide is-${at}`} style={{ top: `${y}px`, '--i': i }}>
                        {label && <span>{label}</span>}
                    </div>
                ))}
                {g && (
                    <>
                        <span className="wm__reg wm__reg--l" style={{ top: `${g.bases[0] - px(g.x) / 2}px` }} />
                        <span className="wm__reg wm__reg--r" style={{ top: `${g.bases[1] - px(g.x) / 2}px` }} />
                    </>
                )}
                {probe && g && (
                    <div className="wm__probe" style={{ left: `${probe.left}px`, width: `${probe.width}px`, top: `${g.bases[probe.line] + px(g.desc) + 10}px` }}>
                        <span>{probe.ch} {probe.units}</span>
                    </div>
                )}
            </div>
            <h1 className="wm__name">
                {lines.map((word, li) => (
                    <span key={word} className="wm__line">
                        {[...word].map((ch, ci) => <span key={ci} data-ch={ch} data-line={li}>{ch}</span>)}
                        <span className="wm__base" />
                    </span>
                ))}
            </h1>
            <p className="wm__meta" aria-hidden="true">{probe ? labels.unit : labels.hint}</p>
        </div>
    );
}
