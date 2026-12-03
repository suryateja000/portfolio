import React, { useRef, useEffect, useCallback } from 'react';
import { FiHome, FiLayers, FiBriefcase, FiMail } from 'react-icons/fi';
import ThemeToggle from './ThemeToggle';

const navIcons = {
  'Home': <FiHome />,
  'Skills': <FiLayers />,
  'Projects': <FiBriefcase />,
  'Contact': <FiMail />,
};

function Layout({ pages, currentPageIndex, setCurrentPageIndex, isDarkMode, toggleTheme }) {
  const isThrottled = useRef(false);
  const throttleTimerRef = useRef(null);
  const fullpageRef = useRef(null);
  const currentPageIndexRef = useRef(currentPageIndex);

  useEffect(() => {
    currentPageIndexRef.current = currentPageIndex;
  }, [currentPageIndex]);

  useEffect(() => {
    return () => {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
      }
    };
  }, []);

  const goToPage = useCallback((nextIndex) => {
    if (nextIndex === currentPageIndexRef.current) return;
    if (nextIndex < 0 || nextIndex >= pages.length) return;
    setCurrentPageIndex(nextIndex);
  }, [pages.length, setCurrentPageIndex]);

  const scheduleThrottle = useCallback(() => {
    isThrottled.current = true;
    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current);
    }
    throttleTimerRef.current = setTimeout(() => {
      isThrottled.current = false;
    }, 800);
  }, []);

  const handleDirection = useCallback((direction) => {
    if (isThrottled.current) return;
    if (direction === 'down') {
      goToPage(currentPageIndexRef.current + 1);
    } else if (direction === 'up') {
      goToPage(currentPageIndexRef.current - 1);
    }
    scheduleThrottle();
  }, [goToPage, scheduleThrottle]);

  useEffect(() => {
    const el = fullpageRef.current;
    if (!el) return;

    const onWheel = (e) => {
      if (e.target.closest('.chat-window')) return;
      e.preventDefault();
      if (Math.abs(e.deltaY) < 20) return;
      handleDirection(e.deltaY > 0 ? 'down' : 'up');
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [handleDirection]);

  const touchStartY = useRef(null);
  const touchStartX = useRef(null);

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartY.current == null || touchStartX.current == null) return;
    const endY = e.changedTouches[0].clientY;
    const endX = e.changedTouches[0].clientX;
    const deltaY = endY - touchStartY.current;
    const deltaX = endX - touchStartX.current;

    const isInsideScrollable = e.target.closest(
      '.skills-main-bento, .projects-list-column, .projects-viewport-column, .contact-layout-container'
    );

    // If gesture is inside scrollable container and primarily vertical, let it scroll naturally
    if (isInsideScrollable && Math.abs(deltaY) > Math.abs(deltaX)) {
      touchStartY.current = null;
      touchStartX.current = null;
      return;
    }

    // Horizontal swipe takes precedence for horizontal page slide
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      handleDirection(deltaX < 0 ? 'down' : 'up');
    } else if (!isInsideScrollable && Math.abs(deltaY) > 50) {
      handleDirection(deltaY < 0 ? 'down' : 'up');
    }

    touchStartY.current = null;
    touchStartX.current = null;
  };

  return (
    <>
      {/* Accessible breadcrumb navigation (screen readers + structured data) */}
      <nav className="sr-only" aria-label="Breadcrumb">
        <ol itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <a itemProp="item" href="https://suryateja0.netlify.app/">
              <span itemProp="name">Home</span>
            </a>
            <meta itemProp="position" content="1" />
          </li>
          {pages[currentPageIndex] && pages[currentPageIndex].name !== 'Home' && (
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <a itemProp="item" href={`https://suryateja0.netlify.app/#${pages[currentPageIndex].name.toLowerCase()}`}>
                <span itemProp="name">{pages[currentPageIndex].name}</span>
              </a>
              <meta itemProp="position" content="2" />
            </li>
          )}
        </ol>
      </nav>

      <header className="site-header">
        <nav className="navbar" aria-label="Main Navigation">
          <ul className="nav-links">
            {pages.map((page, index) => (
              <li key={page.name}>
                <a
                  href={index === 0 ? '/' : `/#${page.name.toLowerCase()}`}
                  className={index === currentPageIndex ? 'active' : ''}
                  title={page.name}
                  aria-label={page.name}
                  aria-current={index === currentPageIndex ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    goToPage(index);
                  }}
                >
                  {navIcons[page.name] || page.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-theme-box">
          <ThemeToggle isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
        </div>
      </header>

      <div className="portfolio-container">
        <div
          ref={fullpageRef}
          className="fullpage-container"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="pages-container"
            style={{
              transform: `translateX(-${currentPageIndex * 100}vw)`,
            }}
          >
            {pages.map((page, index) => (
              <section
                key={page.name}
                className="page-section"
                id={page.name.toLowerCase()}
                aria-label={page.name}
              >
                <div className="page-content">
                  <div className="page-container">
                    {page.component}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>

      {/* Hidden footer for SEO internal linking (not visually rendered) */}
      <footer className="sr-only" aria-label="Site Navigation">
        <nav aria-label="Footer Navigation">
          <a href="/">Home</a>
          <a href="/#skills">Skills</a>
          <a href="/#projects">Projects</a>
          <a href="/#contact">Contact</a>
          <a href="https://github.com/suryateja000" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/surya-teja-medisetty-5b62822a3/" rel="noopener noreferrer">LinkedIn</a>
        </nav>
        <p>© {new Date().getFullYear()} Medisetty Surya Teja. All rights reserved.</p>
      </footer>
    </>
  );
}

export default Layout;
