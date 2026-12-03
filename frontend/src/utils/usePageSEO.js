import { useEffect } from 'react';

/**
 * SEO metadata configuration for each page section.
 * Each page has a unique title, meta description, canonical hash, and H1 text.
 */
const PAGE_SEO = {
  Home: {
    title: 'Surya Teja – Full Stack & AI Software Engineer Portfolio',
    description:
      'Medisetty Surya Teja – Full Stack & AI Software Engineer. 3 internships, 20+ projects in React, React Native, Python, FastAPI, LangGraph, LiveKit Voice AI, and Django. LeetCode Knight (1880) & IJITEST published.',
    hash: '',
  },
  Skills: {
    title: 'Technical Skills | Surya Teja – Full Stack & AI Software Engineer',
    description:
      'Surya Teja\'s technical skills: Python, JavaScript, TypeScript, React, React Native, Flutter, Next.js, FastAPI, Django, Node.js, LangGraph, Mem0, LiveKit Cloud, TensorFlow, MongoDB, PostgreSQL, and Docker.',
    hash: '#skills',
  },
  Projects: {
    title: 'Projects | Surya Teja – Full Stack & AI Software Engineer',
    description:
      'Browse 20+ projects by Surya Teja including USaveBlood, GameVault, YouTubeBot, Agent D-I-D, DesignCritic AI, and Stream2Pod across Voice AI, multi-agent systems, full-stack web, and mobile.',
    hash: '#projects',
  },
  Contact: {
    title: 'Contact | Surya Teja – Full Stack & AI Software Engineer',
    description:
      'Get in touch with Surya Teja Medisetty for remote software/AI engineering roles, internships, or collaboration via email, LinkedIn, or the contact form.',
    hash: '#contact',
  },
};

const SITE_URL = 'https://suryateja0.netlify.app';

/**
 * usePageSEO — Updates document title, meta description, and canonical URL
 * whenever the active page section changes in the SPA.
 */
function usePageSEO(pageName) {
  useEffect(() => {
    const seo = PAGE_SEO[pageName];
    if (!seo) return;

    // Update document title (browser tab)
    document.title = seo.title;

    // Update meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', seo.description);
    }

    // Update canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `${SITE_URL}/${seo.hash}`);
    }

    // Update OG tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seo.description);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', `${SITE_URL}/${seo.hash}`);

    // Update Twitter tags
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', seo.title);

    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', seo.description);

    // Update URL hash for bookmarkability (without triggering navigation)
    if (seo.hash) {
      window.history.replaceState(null, '', `/${seo.hash}`);
    } else {
      window.history.replaceState(null, '', '/');
    }
  }, [pageName]);
}

export default usePageSEO;
export { PAGE_SEO };
