import { useEffect, useRef } from 'react';
import { mountFrame } from '../lib/frame';

// Four corners and a label; lib/frame.js moves them.
export default function Frame() {
    const ref = useRef(null);
    useEffect(() => mountFrame(ref.current), []);
    return <div ref={ref} className="frame corners" aria-hidden="true"><i /><i /><i /><i /><b /></div>;
}
