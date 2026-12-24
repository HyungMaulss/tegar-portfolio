import { Fragment, useEffect, useRef } from 'react';

// Display text whose words rise in when it comes into view.
export default function Rise({ text }) {
    const ref = useRef(null);

    useEffect(() => {
        const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.disconnect(); } }, { rootMargin: '0px 0px -12%' });
        seen.observe(ref.current);
        return () => seen.disconnect();
    }, []);

    return (
        <span ref={ref} className="rise">
            {text.split(' ').map((word, i, all) => <Fragment key={i}><span style={{ '--i': i }}>{word}</span>{i < all.length - 1 && ' '}</Fragment>)}
        </span>
    );
}
