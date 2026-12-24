// Fills spread from where the pointer came in and shrink to where it goes out: this only tells CSS where that was.
export function hover() {
    const onEdge = (e) => {
        const el = e.pointerType === 'mouse' && e.target.closest?.('.btn, .fill');
        if (!el || el.contains(e.relatedTarget)) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--x', `${e.clientX - r.left}px`);
        el.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointerover', onEdge);
    document.addEventListener('pointerout', onEdge);
    return () => { document.removeEventListener('pointerover', onEdge); document.removeEventListener('pointerout', onEdge); };
}
