import { Fragment, useEffect, useRef } from 'react';

// Display text whose words rise in when it comes into view. The letters are separate so lib/hover.js can swell
// them under the pointer; screen readers get the plain text.
export default function Letters({ text }) {
    const ref = useRef(null);

    useEffect(() => {
        const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.disconnect(); } }, { rootMargin: '0px 0px -12%' });
        seen.observe(ref.current);
        return () => seen.disconnect();
    }, []);

    return (
        <>
            <span className="visually-hidden">{text}</span>
            <span ref={ref} className="letters" aria-hidden="true">
                {text.split(' ').map((word, i, all) => (
                    <Fragment key={i}>
                        <span className="letters__w" data-i={Math.min(i, 9)}>{[...word].map((c, j) => <span key={j}>{c}</span>)}</span>
                        {i < all.length - 1 && ' '}
                    </Fragment>
                ))}
            </span>
        </>
    );
}
