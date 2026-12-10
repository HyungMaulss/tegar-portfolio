import { useEffect, useRef } from 'react';

// Hosts the Hairline release-gate figure the way the package's bench does: the kernel (public/hairline/kernel.js,
// unchanged) defines window.HL; the figure's source calls hairline({ mount, range, ... }) and is run once per mount.
let kernel;
const loadKernel = () => (kernel ??= new Promise((done, fail) => {
    const s = document.createElement('script');
    s.src = '/hairline/kernel.js';
    s.onload = done;
    s.onerror = fail;
    document.head.append(s);
}));
let figure;
const loadFigure = () => (figure ??= fetch('/hairline/release-gate.js').then((r) => r.text()));

export default function ReleaseGate({ label, onRead }) {
    const stage = useRef(null);

    useEffect(() => {
        let handle;
        let gone = false;
        Promise.all([loadKernel(), loadFigure()]).then(([, src]) => {
            const HL = window.HL, el = stage.current;
            if (gone || !HL || !el) return;
            HL.inject(document);
            const host = (fig) => {
                el.setAttribute('data-hairline', fig.name);
                const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, el);
                const read = { get textContent() { return ''; }, set textContent(v) { onRead(String(v ?? '')); } };
                handle = fig.mount({ stage: el, svg, read }, fig.range[1]);
            };
            new Function('HL', 'hairline', src)(HL, host);
        }).catch(() => { /* the diagram is an extra; the gate list beside it carries the content */ });
        return () => { gone = true; handle?.destroy(); };
    }, [onRead]);

    return <div ref={stage} className="gate__stage" role="img" aria-label={label} />;
}
