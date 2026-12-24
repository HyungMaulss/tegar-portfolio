import { useLanguage } from '../context/LanguageContext';
import { Tick } from './Icons';
import './Demo.css';

// Where the hand is on each beat, in the shop card's own pixels: at rest, on the plus, by the total, on the large button.
const REST = [292, 290], PLUS = [262, 100], TOTAL = [146, 158], PAY = [176, 268];
const HAND = [REST, PLUS, PLUS, TOTAL, TOTAL, REST, REST, REST, REST, REST, PAY, PLUS, PLUS, TOTAL, PAY, REST];
const LOAD = [12, 16, 15, 22, 28, 26, 35, 41, 39, 48, 55, 53, 60, 62]; // drawn, not measured: the answer time while buyers are added, in % of the chart

const Corners = ({ state, label }) => <span className={`corners app__mark ${state ? 'is-on' : ''}`} data-state={state || 'ok'}><i /><i /><i /><i /><b>{label}</b></span>;

// The example shop on one beat of Approach.jsx. The price of two shirts is wrong until it is fixed on beat 8.
export default function Demo({ beat, round }) {
    const { t, language } = useLanguage();
    const d = t.demo;
    const money = (k) => `Rp${k}${language === 'id' ? '.' : ','}000`;
    const qty = beat < 2 || beat === 10 || beat === 11 ? 1 : 2;
    const wrong = beat >= 2 && beat < 8;
    const total = qty === 1 ? 45 : wrong ? 80 : 90;
    const mark = beat >= 3 && beat < 8 ? 'bug' : beat === 8 || beat === 9 || beat === 13 ? 'ok' : '';
    const passed = beat - 10; // checks ticked in the last round

    return (
        <div className="demo" data-state={beat >= 3 && beat < 8 ? 'bug' : beat === 8 || beat === 9 || beat === 15 ? 'ok' : undefined} role="img" aria-label={d.figure}>
            <div className={`app ${beat < 4 ? 'is-solo' : ''}`}>
                <p className="app__name">{d.cart}</p>
                <div className="app__item">
                    <svg viewBox="0 0 48 48"><path d="M17 9l-9 5 3 9 5-2v18h16V21l5 2 3-9-9-5c-1 3-3.5 5-7 5s-6-2-7-5z" /></svg>
                    <p>{d.item}<span>{money(45)}</span></p>
                    <div className="app__qty"><i>−</i><b key={qty}>{qty}</b><i className={beat === 2 || beat === 12 ? 'is-hit' : ''}>+</i></div>
                </div>
                <p className="app__total">{d.total}<span className="app__sum"><strong key={total}>{money(total)}</strong><Corners state={mark} label={mark === 'bug' ? d.should.replace('{n}', money(90)) : d.right} /></span></p>
                <p className={`app__pay ${beat === 14 ? 'is-hit' : ''}`}>{d.pay}</p>
                <div className={`app__login ${beat < 10 ? 'is-next' : beat > 10 ? 'is-past' : ''}`}>
                    <p className="app__name">{d.login}</p>
                    <p>{d.email}<span><b>{d.buyer}</b></span></p>
                    <p>{d.password}<span><b>••••••••</b></span></p>
                    <p className={`app__pay ${beat === 10 ? 'is-hit' : ''}`}>{d.login}</p>
                </div>
                <p className={`app__paid ${beat === 15 ? 'is-on' : ''}`} data-state="ok"><Tick />{d.paid}</p>
                <svg className="app__hand" viewBox="0 0 24 24" style={{ translate: `${HAND[beat][0]}px ${HAND[beat][1]}px` }}><path d="M4 2l15 11-6.5 1.2L16 21l-3.2 1.5-3.3-6.9L5 20z" /></svg>
            </div>

            <span className={`wire ${round === 1 ? 'is-on' : ''} ${beat === 5 ? 'is-out' : beat === 9 ? 'is-busy' : ''}`} data-state={beat === 6 || beat === 7 ? 'bug' : 'ok'}><i key={beat === 5 ? 'ask' : beat === 9 ? 'load' : 'answer'} /></span>

            <div className="side">
                <div className={`note ${beat === 4 ? 'is-on' : ''}`} data-state="bug">
                    <p className="note__head"><Tick />{d.report}</p>
                    <dl>{d.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                </div>
                <div className={`note ${round === 1 && beat < 9 ? 'is-on' : ''}`} data-state={beat === 8 ? 'ok' : beat >= 6 ? 'bug' : undefined}>
                    <p className="note__head"><Tick />{d.server}</p>
                    <dl>
                        <div><dt>{d.asked}</dt><dd>2 × {money(45)}</dd></div>
                        <div className={beat >= 6 ? 'is-in' : 'is-out'}><dt>{d.answered}</dt><dd key={total}>{money(total)}</dd></div>
                    </dl>
                    <p className={beat >= 7 ? 'is-in' : 'is-out'}>{beat >= 8 ? d.fixed : d.cause}</p>
                </div>
                <div className={`note ${beat === 9 ? 'is-on' : ''}`} data-state="ok">
                    <p className="note__head"><Tick />{d.load}</p>
                    <div className="load"><span>{d.limit}</span>{LOAD.map((h, i) => <i key={i} style={{ '--i': i, height: `${h}%` }} />)}</div>
                    <p>{d.loadNote}</p>
                </div>
                <div className={`note ${round === 2 ? 'is-on' : ''}`} data-state={beat === 15 ? 'ok' : undefined}>
                    <p className="note__head">{d.run}</p>
                    <ul>{d.checks.map((c, i) => <li key={c} data-state={passed > i ? 'ok' : undefined}><Tick />{c}</li>)}</ul>
                    <p className={beat === 15 ? 'is-in' : 'is-out'}><strong>{d.ready}</strong></p>
                </div>
            </div>
        </div>
    );
}
