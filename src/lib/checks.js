// The tests this page runs on itself (components/Hero.jsx). Each reads what the browser painted, so a broken part
// really fails and a repaired one really passes.
const light = (rgb) => {
    const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// WCAG contrast of two [r, g, b] colours, 1 to 21. Body text needs 4.5.
export function contrast(a, b) {
    const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

// Degrees of tilt and pixels of shift in a computed `transform`.
export function offset(transform) {
    const m = /matrix\(([^)]+)\)/.exec(transform)?.[1].split(',').map(Number);
    if (!m) return { angle: 0, shift: 0 };
    return { angle: Math.abs((Math.atan2(m[1], m[0]) * 180) / Math.PI), shift: Math.hypot(m[4], m[5]) };
}

// Pixels of blur in a computed `filter`.
export const blur = (filter) => Number(/blur\(([\d.]+)px\)/.exec(filter)?.[1] ?? 0);

// The word as a reader sees it: pieces in the order they stand, whatever their order in the document.
export const read = (pieces) => [...pieces].sort((a, b) => a.left - b.left).map((p) => p.text).join('');
