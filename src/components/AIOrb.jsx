import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import logger from '../utils/logger';

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

export default function AIOrb({ footprintContext }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your CarbonIQ assistant 🌱 Ask me anything about carbon emissions, reduction strategies, or understanding your footprint data.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    // Sanitize user input to prevent XSS
    const sanitizedText = escapeHTML(text);

    const userMsg = { role: 'user', content: sanitizedText };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      // Calculate top category and value
      let topCategory = 'None';
      let topCategoryValue = 0;
      if (footprintContext?.breakdown) {
        const sorted = Object.entries(footprintContext.breakdown)
          .sort((a, b) => b[1] - a[1]);
        topCategory = sorted[0]?.[0] || 'None';
        topCategoryValue = sorted[0]?.[1] || 0;
      }
      const totalFootprint = footprintContext?.total || 0;
      const userRegion = footprintContext?.region || 'Unknown';

      // Build context-enriched messages for the API
      const apiMessages = [
        {
          role: 'user',
          content: `[CONTEXT] You are CarbonIQ's AI assistant. The user's current carbon footprint is ${totalFootprint} kg CO₂e this month. Their highest emission category is ${topCategory} at ${topCategoryValue} kg CO₂e. Their region is ${userRegion}. Give specific, personalised advice based on these numbers.`,
        },
        ...updatedMessages.map(m => ({
          role: m.role,
          content: m.content,
        })),
      ];

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.ok) throw new Error('API error');

      const data = await res.json();
      const aiText = data.content?.[0]?.text || "I'm having trouble right now. Try again in a moment!";

      setMessages(prev => [...prev, { role: 'assistant', content: aiText }]);
    } catch (err) {
      logger.error('AI chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "I'm unable to connect right now. Make sure the API server is running or check your GEMINI_API_KEY.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="ai-orb">
      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="glass-card-solid ai-chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="ai-chat-header">
              <span className="ai-chat-header-title">
                🌿 CarbonIQ Assistant
              </span>
              <button
                className="btn-ghost"
                onClick={() => setIsOpen(false)}
                style={{ padding: '4px 8px', fontSize: '0.9rem' }}
                aria-label="Close AI Assistant"
              >
                ✕
              </button>
            </div>

            <div className="ai-chat-messages">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  className={`ai-message ${msg.role}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {msg.content}
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  className="ai-message assistant"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <span aria-hidden="true" style={{ display: 'inline-flex', gap: '4px' }}>
                    <span style={{ animation: 'float 1s ease-in-out infinite' }}>●</span>
                    <span style={{ animation: 'float 1s ease-in-out infinite 0.15s' }}>●</span>
                    <span style={{ animation: 'float 1s ease-in-out infinite 0.3s' }}>●</span>
                  </span>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="ai-chat-input">
              <label htmlFor="ai-chat-input" style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', borderWidth: 0 }}>Ask about your footprint</label>
              <input
                id="ai-chat-input"
                type="text"
                placeholder="Ask about your footprint..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <button
                className="ai-chat-send"
                onClick={handleSend}
                disabled={loading || !input.trim()}
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Orb trigger */}
      <motion.button
        className="ai-orb-trigger"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="CarbonIQ AI Assistant"
        aria-label="AI Carbon Assistant"
        style={{
          width: '60px', height: '60px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, #00F5FF 0%, #7C3AED 60%, transparent 100%)',
          border: 'none',
          boxShadow: '0 0 20px rgba(0, 245, 255, 0.4), inset 0 0 20px rgba(124, 58, 237, 0.6)',
          animation: loading ? 'ripple 1s infinite' : 'pulse-sphere 3s infinite',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: '#fff',
          fontSize: '1.2rem',
          zIndex: 50
        }}
      >
        <span aria-hidden="true">{isOpen ? '✕' : ''}</span>
      </motion.button>
    </div>
  );
}

AIOrb.propTypes = {
  footprintContext: PropTypes.shape({
    total: PropTypes.number,
    breakdown: PropTypes.object,
    perCapita: PropTypes.number,
    region: PropTypes.string,
    householdSize: PropTypes.number,
    energyTariff: PropTypes.string,
    activityCount: PropTypes.number,
  }),
};
