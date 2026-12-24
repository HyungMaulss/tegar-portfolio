import { Link, useNavigate } from 'react-router-dom';
import { spread } from '../lib/spread';

// A link to a test suite's code page: loads it first, then lets it spread out from the link.
export default function CodeLink({ id, ...rest }) {
    const navigate = useNavigate();
    const to = `/code/${id}`;
    const load = () => import('./CodeViewer');
    const open = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab or window
        e.preventDefault();
        spread(e.currentTarget, () => navigate(to), load());
    };
    return <Link to={to} onClick={open} onPointerEnter={load} {...rest} />;
}
