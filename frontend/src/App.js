import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import Chatbot from './components/Chatbot';
import Home from './pages/Home';
import Skills from './pages/Skills';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import usePageSEO from './utils/usePageSEO';
import { RiRobot2Line } from 'react-icons/ri';

const PAGE_NAMES = ['Home', 'Skills', 'Projects', 'Contact'];

/**
 * Resolve initial page index from URL hash (e.g., /#skills → 1)
 * Enables deep-linking and clean SEO-friendly URL slugs for SPA sections.
 */
function getInitialPageIndex() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  const index = PAGE_NAMES.findIndex(name => name.toLowerCase() === hash);
  return index >= 0 ? index : 0;
}

function App() {
  const [currentPageIndex, setCurrentPageIndex] = useState(getInitialPageIndex);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Dynamic SEO: update title, meta, canonical, OG per page section
  usePageSEO(PAGE_NAMES[currentPageIndex]);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPageIndex(getInitialPageIndex());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', isDarkMode);
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const pages = useMemo(
    () => [
      { component: <Home onOpenChat={() => setIsChatOpen(true)} />, name: 'Home' },
      { component: <Skills />, name: 'Skills' },
      { component: <Projects />, name: 'Projects' },
      { component: <Contact />, name: 'Contact' },
    ],
    []
  );

  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  return (
    <>
      <Layout
        pages={pages}
        currentPageIndex={currentPageIndex}
        setCurrentPageIndex={setCurrentPageIndex}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />

      {!isChatOpen && (
        <button
          className="chat-toggle-button"
          onClick={toggleChat}
          aria-label="Open AI portfolio assistant"
          title="AI Assistant"
        >
          <RiRobot2Line className="bot-icon-svg" />
        </button>
      )}

      <Chatbot
        isChatOpen={isChatOpen}
        toggleChat={toggleChat}
      />
    </>
  );
}

export default App;
