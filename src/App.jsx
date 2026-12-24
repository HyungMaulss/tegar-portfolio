import { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, useParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import Line from './components/Line';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Experience from './components/Experience';
import Approach from './components/Approach';
import Projects from './components/Projects';
import About from './components/About';
import Contact from './components/Contact';
import BackToTop from './components/BackToTop';
import { hover } from './lib/hover';

const CodeViewer = lazy(() => import('./components/CodeViewer'));
const Chatbot = lazy(() => import('./components/Chatbot'));

function HomePage() {
  const peek = useRef(null);
  useEffect(() => hover(peek.current), []);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <div className="page">
        <main id="main">
          <Hero />
          <Experience />
          <Approach />
          <Projects />
          <About />
        </main>
        <Contact />
        <Line />
      </div>
      <BackToTop />
      <span ref={peek} className="peek" aria-hidden="true" />
    </>
  );
}

function CodeViewerPage() {
  const { type } = useParams();
  const navigate = useNavigate();
  const { key } = useLocation();
  // Braces matter: scrollTo returns a Promise in recent Chrome, and an effect must not return one.
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [type]);
  useEffect(() => { document.getElementById('splash')?.remove(); }, []);
  // Back returns to where the reader left off, unless this page was opened directly.
  const back = () => (key === 'default' ? navigate('/') : navigate(-1));
  // key: switching suites remounts the viewer, resetting view/copy state.
  return <CodeViewer key={type} codeType={type} onBack={back} />;
}

export default function App() {
  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Suspense fallback={<div className="route-loading" role="status" aria-label="Loading"><span /></div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/code/:type" element={<CodeViewerPage />} />
            </Routes>
            <Chatbot />
          </Suspense>
        </BrowserRouter>
      </MotionConfig>
    </LanguageProvider>
  );
}
