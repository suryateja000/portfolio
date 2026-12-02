/**
 * Legacy router re-exporting the true Client-Side RAG Engine.
 * All queries are processed dynamically via BM25 retrieval + Gemini 2.5 Flash.
 * ZERO hardcoded answers.
 */
export { queryRAGEngine as processUserQuery } from './ragEngine.js';

export const getDynamicStarterSuggestions = () => [
  "Tell me about Surya's internships",
  "What are Surya's key skills & tech stack?",
  "Show me his top AI & RAG projects"
];
