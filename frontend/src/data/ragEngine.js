import { KNOWLEDGE_BASE } from './knowledgeBase.js';

/**
 * ==============================================================================
 * CLIENT-SIDE RAG & BACKEND API CLIENT
 * ==============================================================================
 * Primary mode: Calls the FastAPI backend (`GET /api/health`, `POST /api/chat`)
 * so no LLM API keys are ever exposed in the browser bundle.
 * Fallback mode: When the backend is unreachable/offline, uses local BM25/TF-IDF
 * retrieval over `knowledgeBase.js` to return grounded portfolio answers.
 * ==============================================================================
 */

const LOCAL_DEV_API_URL = 'http://localhost:8000';

export const getApiBaseUrl = () => {
  const configured = (process.env.REACT_APP_API_URL || '').trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return LOCAL_DEV_API_URL;
  }
  return '';
};

// Common English stopwords for high-precision local retrieval filtering
const STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and',
  'any', 'are', 'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being',
  'below', 'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot', 'could',
  'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down',
  'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t',
  'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here',
  'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d',
  'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its',
  'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor',
  'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll',
  'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s',
  'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these',
  'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through',
  'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll',
  'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where',
  'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t',
  'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours',
  'yourself', 'yourselves', 'tell', 'show', 'give', 'know', 'want', 'please', 'details'
]);

export const buildKnowledgeChunks = () => {
  const p = KNOWLEDGE_BASE.profile;
  const chunks = [];

  chunks.push({
    id: 'profile-bio',
    title: `Biography & Profile (${p.name})`,
    category: 'profile',
    tags: ['profile', 'bio', 'about', 'name', 'education', 'college', 'cgpa', 'degree', 'viit', 'vignan', 'location'],
    content: `**${p.name}** (${p.nickname}) — ${p.title}\n- **Location:** ${p.location}\n- **Summary:** ${p.summary}\n- **Education:** ${p.education.degree} at ${p.education.institution} (${p.education.timeline}), CGPA: ${p.education.cgpa}/10.0`
  });

  KNOWLEDGE_BASE.experience.forEach((exp, idx) => {
    chunks.push({
      id: `exp-${idx}-${exp.company.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      title: `${exp.role} at ${exp.company}`,
      category: 'experience',
      tags: ['experience', 'internship', 'work', 'job', exp.company.toLowerCase(), exp.role.toLowerCase(), 'company', 'role'],
      content: `**${exp.role}** at **${exp.company}** (${exp.duration})\n${exp.description}`
    });
  });

  const s = KNOWLEDGE_BASE.skills;
  chunks.push({
    id: 'skills-languages-frontend',
    title: 'Programming Languages & Frontend Stack',
    category: 'skills',
    tags: ['skills', 'languages', 'frontend', 'python', 'java', 'javascript', 'typescript', 'react', 'react native', 'expo', 'next.js', 'tailwind', 'css'],
    content: `- **Languages:** ${s.languages.join(', ')}\n- **Frontend & Mobile:** ${s.frontend.join(', ')}`
  });

  chunks.push({
    id: 'skills-backend-ai',
    title: 'Backend, AI/ML & Cloud Stack',
    category: 'skills',
    tags: ['skills', 'backend', 'ai', 'ml', 'langgraph', 'langchain', 'rag', 'mem0', 'llm', 'fastapi', 'node.js', 'express', 'docker', 'aws', 'databases', 'mongodb', 'postgresql', 'supabase'],
    content: `- **Backend:** ${s.backend.join(', ')}\n- **AI & ML:** ${s.ai_and_ml.join(', ')}\n- **Databases:** ${s.databases.join(', ')}\n- **Tools & Cloud:** ${s.tools_and_cloud.join(', ')}\n- **Core Competencies:** ${s.core_competencies.join(', ')}`
  });

  const cp = KNOWLEDGE_BASE.competitive_programming;
  chunks.push({
    id: 'competitive-programming',
    title: 'Competitive Programming',
    category: 'competitive_programming',
    tags: ['leetcode', 'codechef', 'competitive programming', 'cp', 'dsa', 'knight', 'rating', 'contest', 'rank', 'algozenith'],
    content: `- **LeetCode:** [${cp.leetcode.rank} (${cp.leetcode.peakRating} peak, ${cp.leetcode.contests} contests)](${cp.leetcode.profileUrl})\n- **CodeChef:** [${cp.codechef.stars} (${cp.codechef.peakRating} peak, ${cp.codechef.contests} contests)](${cp.codechef.profileUrl})\n- **Leadership:** ${cp.leadership}`
  });

  KNOWLEDGE_BASE.publications.forEach((pub, idx) => {
    chunks.push({
      id: `pub-${idx}`,
      title: pub.title,
      category: 'publication',
      tags: ['research', 'paper', 'publication', 'deep reinforcement learning', 'rl', 'ijitest', 'machine learning'],
      content: `${pub.description} ([Read Paper](${pub.link}))`
    });
  });

  KNOWLEDGE_BASE.projects.forEach((pr) => {
    const links = [
      pr.liveUrl && pr.liveUrl !== '#' ? `[Live Demo](${pr.liveUrl})` : null,
      pr.githubUrl && pr.githubUrl !== '#' ? `[GitHub](${pr.githubUrl})` : null,
    ].filter(Boolean).join(' | ');
    chunks.push({
      id: `project-${pr.id}`,
      title: `${pr.name} (${pr.category})`,
      category: 'project',
      tags: ['project', 'projects', pr.name.toLowerCase(), pr.category.toLowerCase(), ...pr.tech.map(t => t.toLowerCase())],
      content: `${pr.description}\n- **Tech Stack:** ${pr.tech.join(', ')}\n- **Features:** ${pr.features.join('; ')}${links ? `\n- **Links:** ${links}` : ''}`
    });
  });

  const c = KNOWLEDGE_BASE.contact;
  chunks.push({
    id: 'contact-info',
    title: 'Contact Information & Social Links',
    category: 'contact',
    tags: ['contact', 'email', 'phone', 'linkedin', 'github', 'reach', 'hire', 'message', 'socials', 'portfolio'],
    content: `- **Email:** [${c.email}](mailto:${c.email})\n- **Phone:** ${c.phone}\n- **LinkedIn:** [Profile](${c.linkedin})\n- **GitHub:** [suryateja000](${c.github})`
  });

  return chunks;
};

const CHUNK_CORPUS = buildKnowledgeChunks();

const tokenize = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/(?<=[a-z])\.(?=[a-z])/g, '')
    .replace(/[^a-z0-9+#.-]/g, ' ')
    .split(/\s+/)
    .filter(token => (token.length > 1 || token === 'c') && !STOPWORDS.has(token));
};

export const retrieveRelevantChunks = (query, topK = 4) => {
  const queryTokens = tokenize(query);

  if (queryTokens.length === 0) {
    return [CHUNK_CORPUS.find(c => c.id === 'profile-bio') || CHUNK_CORPUS[0]];
  }

  const N = CHUNK_CORPUS.length;
  const k1 = 1.2;
  const b = 0.75;

  const docTokensMap = new Map();
  let totalLength = 0;

  CHUNK_CORPUS.forEach(chunk => {
    const tokens = tokenize(`${chunk.title} ${chunk.tags.join(' ')} ${chunk.content}`);
    docTokensMap.set(chunk.id, tokens);
    totalLength += tokens.length;
  });

  const avgdl = totalLength / N;

  const idfMap = new Map();
  queryTokens.forEach(qToken => {
    let docCount = 0;
    CHUNK_CORPUS.forEach(chunk => {
      const tokens = docTokensMap.get(chunk.id);
      if (tokens.includes(qToken)) {
        docCount++;
      }
    });
    const idf = Math.log(1 + (N - docCount + 0.5) / (docCount + 0.5));
    idfMap.set(qToken, Math.max(idf, 0.1));
  });

  const scoredChunks = CHUNK_CORPUS.map(chunk => {
    const tokens = docTokensMap.get(chunk.id);
    const docLen = tokens.length;
    let score = 0;

    const termFreq = {};
    tokens.forEach(t => {
      termFreq[t] = (termFreq[t] || 0) + 1;
    });

    const titleTokens = new Set(tokenize(chunk.title));
    const tagTokens = new Set(tokenize(chunk.tags.join(' ')));

    queryTokens.forEach(qToken => {
      const tf = termFreq[qToken] || 0;
      if (tf > 0) {
        const idf = idfMap.get(qToken) || 0.1;
        const numerator = tf * (k1 + 1);
        const denominator = tf + k1 * (1 - b + b * (docLen / avgdl));
        score += idf * (numerator / denominator);

        if (titleTokens.has(qToken)) score += 2.5;
        if (chunk.tags.includes(qToken) || tagTokens.has(qToken)) score += 2.0;
      }
    });

    return { chunk, score };
  });

  scoredChunks.sort((a, b) => b.score - a.score);
  const positiveMatches = scoredChunks.filter(s => s.score > 0).map(s => s.chunk);

  if (positiveMatches.length > 0) {
    return positiveMatches.slice(0, topK);
  }

  return [
    CHUNK_CORPUS.find(c => c.id === 'profile-bio'),
    CHUNK_CORPUS.find(c => c.id === 'skills-languages-frontend')
  ].filter(Boolean);
};

const buildLocalFallbackResponse = (query) => {
  const chunks = retrieveRelevantChunks(query, 3);
  const sections = chunks.map(c => `### ${c.title}\n${c.content}`).join('\n\n');
  const response = `*(Offline mode — showing results from local portfolio knowledge base)*\n\n${sections}`;

  return {
    response,
    suggestions: [
      "Tell me about Surya's internships",
      "What are Surya's key skills & tech stack?",
      "How can I contact Surya?"
    ],
    source: 'local-fallback',
    retrievedSources: chunks.map(c => c.title)
  };
};

/**
 * Checks whether the FastAPI backend is reachable and healthy.
 */
export const checkBackendHealth = async () => {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(`${baseUrl}/api/health`, {
      method: 'GET',
      signal: controller.signal
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === 'healthy';
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Queries the FastAPI backend (`POST /api/chat`) and falls back gracefully
 * to local BM25 retrieval over `knowledgeBase.js` when the backend is offline.
 */
export const queryRAGEngine = async (userQuery, sessionId = 'default-session') => {
  const query = userQuery.trim().slice(0, 500);
  if (!query) {
    return buildLocalFallbackResponse('');
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return buildLocalFallbackResponse(query);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, session_id: sessionId }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data?.response) {
      throw new Error('Empty response from backend');
    }

    const suggestions = Array.isArray(data.suggestions)
      ? data.suggestions.filter(s => typeof s === 'string' && s.trim().length > 0).slice(0, 3)
      : [];

    return {
      response: data.response,
      suggestions: suggestions.length > 0 ? suggestions : [
        "Tell me about his key projects",
        "What is his LeetCode ranking?",
        "How can I contact Surya?"
      ],
      source: 'backend'
    };
  } catch (err) {
    console.warn('Backend unavailable, using local knowledge base fallback:', err.message);
    return buildLocalFallbackResponse(query);
  } finally {
    clearTimeout(timer);
  }
};
