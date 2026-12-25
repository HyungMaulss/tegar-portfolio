# Tegar Maulana · QA Engineer portfolio

**Live:** [tegarmaulana-portfolio.vercel.app](https://tegarmaulana-portfolio.vercel.app)

My portfolio as a Quality Assurance Engineer: experience, projects, and readable samples of my Cypress, Playwright, Selenium and K6 test suites with a replayed run.

React 19 + Vite. The page opens with bugs in it, tests itself, and fixes them. Four colour tones (green means passed, orange means found), light/dark theme, EN/ID copy, a portfolio-only chat assistant, and a code viewer for the test framework samples.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm test` | Chatbot intents and the page's own checks (Node built-in test runner, no extra deps) |
| `npm run lint` | ESLint |
| `npm run resume` | Rebuild the portfolio deck in `public/` from `src/data/`: the PPT (9 slides, Morph transitions) and the PDF (needs Edge or Chrome, and the internet for the font). Run it after changing portfolio content |

## Where things live

```
src/
  data/
    profile.js       contact details, skill groups, which projects have source (single source of truth)
    translations.js  every visible string, EN and ID
    codeSnippets.jsx sample test code + simulated output for the code viewer
  lib/
    chatbot.js       closed-domain intent matcher: answers are built only from the data above
    chatbot.test.js  intent + off-topic refusal tests
    checks.js        the tests the page runs on itself: contrast, tilt, spelling (+ checks.test.js)
    frame.js         the inspection frame that follows the opening test, the reader and the pointer; becomes a ring, box, line or magnifier
    scroll.js        the one scroll listener: scenes that follow the reader, gliding to where the page is
    progress.js      how far a scene is, and which part of it is due (+ progress.test.js)
    hover.js         tells button fills where the pointer came in
    spread.js        the page change that spreads from the pressed control (theme, language, code pages)
  components/        one component + one CSS file per section (Logo.jsx is the traced brand logo, Cycle.jsx the sentence that
                     writes itself while its shape changes)
  context/           language provider (persists choice in localStorage)
  tokens.css         the four colour tones and everything mixed from them, spacing, type
  base.css index.css base styles, shared pieces
```

To change content, edit `src/data/`. Components only render it.

## Chat assistant

There is no LLM and no API key. `src/lib/chatbot.js` scores the question against portfolio intents
(experience, projects, a named tool, contact, ...). Anything off-topic, or a request to write code,
translate, tell a joke, ignore instructions, is refused. Add new topics there and add a case to the test.
