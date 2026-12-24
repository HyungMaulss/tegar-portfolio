import { Fragment, useEffect, useRef } from 'react';

// Display text that makes an entrance when it comes into view. `how`: scan, cross or break; words rise without one.
export default function Rise({ text, how }) {
    const ref = useRef(null);

    useEffect(() => {
        const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.disconnect(); } }, { rootMargin: '0px 0px -12%' });
        seen.observe(ref.current);
        return () => seen.disconnect();
    }, []);

    return (
        <span ref={ref} className={`rise ${how ? `rise--${how}` : ''}`}>
            {text.split(' ').map((word, i, all) => <Fragment key={i}><span style={{ '--i': i }}>{word}</span>{i < all.length - 1 && ' '}</Fragment>)}
        </span>
    );
}
