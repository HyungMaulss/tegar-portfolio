// The few icons the page uses, from one stroke set on a 24 grid. All decorative: the text or label beside them carries the meaning.
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Download = () => <svg {...base} aria-hidden="true"><path d="M12 4v12" /><path d="M6 11l6 6 6-6" /><path d="M5 20h14" /></svg>;
export const Menu = () => <svg {...base} aria-hidden="true"><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>;
export const Close = () => <svg {...base} aria-hidden="true"><path d="M6 6l12 12" /><path d="M18 6L6 18" /></svg>;
export const ArrowUp = () => <svg {...base} aria-hidden="true"><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></svg>;
