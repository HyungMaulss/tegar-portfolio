// The few icons the page uses, from one stroke set on a 24 grid. All decorative: the text or label beside them carries the meaning.
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Download = () => <svg {...base} aria-hidden="true"><path d="M12 4v12" /><path d="M6 11l6 6 6-6" /><path d="M5 20h14" /></svg>;
export const Menu = () => <svg {...base} aria-hidden="true"><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>;
export const Close = () => <svg {...base} aria-hidden="true"><path d="M6 6l12 12" /><path d="M18 6L6 18" /></svg>;
export const ArrowUp = () => <svg {...base} aria-hidden="true"><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></svg>;

// The result of a test. A parent's data-state (or .is-ok) turns the empty ring into a pass or a finding.
export const Tick = () => <svg className="tick" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9.5" /><path className="tick__ok" pathLength="1" d="M6.4 11.4l3.1 3.1 6.1-6.7" /><path className="tick__bug" d="M11 6.3v5.6M11 15.4v.2" /></svg>;
