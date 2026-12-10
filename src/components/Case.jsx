import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import './Case.css';

// The same replayed run the code viewer shows for the Cypress suite (src/data/codeSnippets.jsx).
const RUN = [
    ['should login with valid credentials', '1.8s', ['POST /api/auth/login → 200 OK', 'Redirected to /dashboard', 'Welcome message verified']],
    ['should add item to cart', '2.3s', ['Login via API → 200 OK', 'Navigated to /products', 'Added to cart → badge shows "1"']],
];

// One project opened as a case: the Cypress suite, with its run printed beside it.
export default function Case() {
    const { t } = useLanguage();
    const p = t.projects;
    const s = t.site;
    const item = p.items.find((i) => i.id === 'cypress');

    return (
        <section id="case" className="section case" aria-labelledby="case-q">
            <div className="container case__grid">
                <div className="case__text">
                    <h2 id="case-q" className="q">{s.caseQ}</h2>
                    <h3 className="case__title">{item.title}</h3>
                    <p className="case__desc">{item.desc}</p>
                    <dl className="case__meta">
                        <div><dt>{s.stack}</dt><dd>{item.tags.join(', ')}</dd></div>
                        <div><dt>{p.sampleRun}</dt><dd className="num">2 passing, 0 failing, 4.1s</dd></div>
                    </dl>
                    <Link to="/code/cypress" className="btn case__cta">{s.readCode}</Link>
                </div>

                <figure className="case__sheet crop" aria-label={`${p.sampleRun}: cypress-e2e.cy.js, 2 passing`}>
                    <figcaption className="case__file"><span>cypress-e2e.cy.js</span><span>{p.sampleRun}</span></figcaption>
                    <ol className="case__run" aria-hidden="true">
                        {RUN.map(([name, time, steps]) => (
                            <li key={name}>
                                <p className="case__test"><span className="case__ok">✓</span>{name}<span className="case__time">{time}</span></p>
                                {steps.map((step) => <p key={step} className="case__step">↳ {step}</p>)}
                            </li>
                        ))}
                    </ol>
                    <p className="case__sum" aria-hidden="true">2 passing, 0 failing<span className="case__time">4.1s</span></p>
                </figure>
            </div>
        </section>
    );
}
