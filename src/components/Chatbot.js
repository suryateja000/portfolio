import React, { useState, useRef, useEffect } from 'react';
import { FiX, FiSend, FiMaximize2, FiMinimize2 } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import { queryRAGEngine, checkBackendHealth } from '../data/ragEngine';

const STARTER_SUGGESTIONS = [
  "Tell me about Surya's internships",
  "What are Surya's key skills & tech stack?",
  "Show me his top AI & RAG projects"
];

const createSessionId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const Chatbot = ({ isChatOpen, toggleChat }) => {
  // --- STATE MANAGEMENT ---
  const [messages, setMessages] = useState(() => [
    {
      text: "Hi! I'm Surya's AI Assistant. Ask me anything about his skills, projects, internships, or experience!",
      sender: "bot",
      suggestions: STARTER_SUGGESTIONS
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isBackendOnline, setIsBackendOnline] = useState(false);

  // --- REFS ---
  const messagesEndRef = useRef(null);
  const chatWindowRef = useRef(null);
  const sessionIdRef = useRef(createSessionId());

  // --- EFFECTS ---

  // Check backend health when chat opens
  useEffect(() => {
    if (!isChatOpen) return;
    let cancelled = false;
    checkBackendHealth().then((online) => {
      if (!cancelled) {
        setIsBackendOnline(online);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isChatOpen]);

  // Effect for scrolling to the bottom of the messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Effect for handling "click outside to close"
  useEffect(() => {
    const handleClickOutside = (event) => {
      const isToggleButton = event.target.closest('.chat-toggle-button');
      if (isChatOpen && chatWindowRef.current && !chatWindowRef.current.contains(event.target) && !isToggleButton) {
        toggleChat();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isChatOpen, toggleChat]);

  // --- EVENT HANDLERS ---

  // Handles sending a message (both from input and suggestion clicks)
  const handleSendMessage = async (outgoingText) => {
    const text = typeof outgoingText === 'string' ? outgoingText : inputValue;
    if (text.trim() === '' || isLoading) return;

    // Clear suggestions from previous messages
    setMessages(prev => prev.map(msg => ({ ...msg, suggestions: [] })));

    // Add user message to state
    setMessages(prev => [...prev, { text, sender: 'user' }]);
    setInputValue('');

    // Set loading indicator
    setIsLoading(true);

    try {
      const result = await queryRAGEngine(text, sessionIdRef.current);
      setIsBackendOnline(result.source === 'backend');
      const botMessage = {
        text: result.response,
        sender: 'bot',
        suggestions: Array.isArray(result.suggestions) ? [...new Set(result.suggestions)].slice(0, 3) : []
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("AI Generation error:", error);
      setIsBackendOnline(false);
      setMessages(prev => [...prev, {
        text: `⚠️ **Assistant Error**: ${error.message || 'Unable to generate response.'}\n\nPlease try again.`,
        sender: 'bot',
        suggestions: STARTER_SUGGESTIONS
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handles the 'Enter' key press in the input field
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Stops the main page from scrolling when you scroll inside the chat
  const handleWheelInChat = (e) => {
    e.stopPropagation();
  };

  // --- RENDER LOGIC ---

  if (!isChatOpen) {
    return null;
  }

  return (
    <div
      ref={chatWindowRef}
      className={`chat-window ${isMaximized ? 'maximized' : ''}`}
      role="dialog"
      aria-label="Portfolio AI Assistant"
      onWheel={handleWheelInChat}
    >
      <div className={`chat-header ${isBackendOnline ? 'connected' : 'offline'}`}>
        <div className="chat-title">
          <h3>Portfolio Assistant</h3>
          <span
            className={`connection-indicator ${isBackendOnline ? 'online' : 'offline'}`}
            title={isBackendOnline ? 'AI Online' : 'Offline (Local Knowledge Mode)'}
            aria-label={isBackendOnline ? 'AI Online' : 'Offline, using local knowledge mode'}
          ></span>
        </div>
        <div className="chat-header-buttons">
          <button
            type="button"
            className="chat-control-btn"
            onClick={() => setIsMaximized(!isMaximized)}
            title={isMaximized ? 'Minimize' : 'Maximize'}
            aria-label={isMaximized ? 'Minimize chat window' : 'Maximize chat window'}
          >
            {isMaximized ? <FiMinimize2 size={16} /> : <FiMaximize2 size={16} />}
          </button>
          <button
            type="button"
            className="chat-control-btn"
            onClick={toggleChat}
            title="Close Chat"
            aria-label="Close chat"
          >
            <FiX size={18} />
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            <div className="message-bubble">
              <div className="message-text">
                {msg.sender === 'bot' ? (
                  <ReactMarkdown
                    components={{
                      a: ({ node, children, ...props }) => (
                        <a {...props} target="_blank" rel="noopener noreferrer">{children}</a>
                      )
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                ) : (
                  msg.text
                )}
              </div>
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="suggestions">
                  {msg.suggestions.map((sugg, i) => (
                    <button key={i} type="button" className="suggestion-button" onClick={() => handleSendMessage(sugg)} disabled={isLoading}>
                      {sugg}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message bot">
            <div className="message-bubble">
              <div className="typing-indicator" aria-label="Thinking...">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <div className="chat-input">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question..."
            aria-label="Ask a question about Surya"
            disabled={isLoading}
            className="chat-input-field"
          />
          <button
            type="button"
            className="chat-send-btn"
            onClick={() => handleSendMessage()}
            disabled={isLoading || inputValue.trim() === ''}
            aria-label="Send message"
            title="Send message"
          >
            {isLoading ? <div className="loading-spinner"></div> : <FiSend size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
