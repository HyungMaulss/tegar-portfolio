import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, useParams } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import Frame from './components/Frame';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Cycle from './components/Cycle';
import Experience from './components/Experience';
import Approach from './components/Approach';
import Projects from './components/Projects';
import About from './components/About';
import Contact from './components/Contact';
import BackToTop from './components/BackToTop';
import { hover } from './lib/hover';

const CodeViewer = lazy(() => import('./components/CodeViewer'));
const Chatbot = lazy(() => import('./components/Chatbot'));

function HomePage({ read, onRead }) {
  useEffect(hover, []);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar read={read} onRead={onRead} />
      <div className="page">
        <main id="main">
          <Hero />
          <Cycle />
          <Experience />
          <Approach />
          <Projects />
          <About />
        </main>
        <Contact read={read} />
        <Frame />
      </div>
      <BackToTop />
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
  // Which sections the visitor has read. Kept here so a visit to a code page does not lose it.
  const [read, setRead] = useState([]);
  const onRead = useCallback((id) => setRead((ids) => (ids.includes(id) ? ids : [...ids, id])), []);
  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Suspense fallback={<div className="route-loading" role="status" aria-label="Loading"><span /></div>}>
            <Routes>
              <Route path="/" element={<HomePage read={read} onRead={onRead} />} />
              <Route path="/code/:type" element={<CodeViewerPage />} />
            </Routes>
            <Chatbot />
          </Suspense>
        </BrowserRouter>
      </MotionConfig>
    </LanguageProvider>
  );
}
