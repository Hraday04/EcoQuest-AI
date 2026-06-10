import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Leaf, Sparkles, HelpCircle, ChevronRight } from 'lucide-react';

export default function Coach() {
  const { chatMessages, sendMessageToCoach, coachTyping } = useApp();
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, coachTyping]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessageToCoach(input);
    setInput('');
  };

  const handleSuggestion = (text) => {
    sendMessageToCoach(text);
  };

  // Simple custom Markdown parser
  const renderMessageText = (text) => {
    const lines = text.split('\n');
    let insideList = false;
    const elements = [];

    lines.forEach((line, index) => {
      let currentLine = line.trim();
      
      // Check for bullet lists
      if (currentLine.startsWith('* ') || currentLine.startsWith('- ')) {
        if (!insideList) {
          insideList = true;
        }
        const bulletText = currentLine.substring(2);
        elements.push(
          <li key={`li_${index}`} style={{ margin: '0.25rem 0', color: 'var(--text-main)' }}>
            {parseBoldText(bulletText)}
          </li>
        );
        return;
      }

      // If we were in a list but current line is not a bullet
      if (insideList && !currentLine.startsWith('* ') && !currentLine.startsWith('- ')) {
        insideList = false;
      }

      if (currentLine === '') {
        elements.push(<div key={`br_${index}`} style={{ height: '0.5rem' }} />);
        return;
      }

      // Parse headers
      if (currentLine.startsWith('### ')) {
        elements.push(<h4 key={`h3_${index}`} style={{ color: '#fff', margin: '0.75rem 0 0.25rem', fontSize: '1rem', fontWeight: '700' }}>{parseBoldText(currentLine.substring(4))}</h4>);
      } else if (currentLine.startsWith('## ')) {
        elements.push(<h3 key={`h2_${index}`} style={{ color: '#fff', margin: '1rem 0 0.5rem', fontSize: '1.15rem', fontWeight: '700' }}>{parseBoldText(currentLine.substring(3))}</h3>);
      } else {
        elements.push(<p key={`p_${index}`} style={{ margin: '0.35rem 0' }}>{parseBoldText(currentLine)}</p>);
      }
    });

    return elements;
  };

  // Parse **bold** markers
  const parseBoldText = (text) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        return <strong key={idx} style={{ color: 'var(--primary-light)', fontWeight: '700' }}>{part}</strong>;
      }
      return part;
    });
  };

  const suggestions = [
    "How do I reduce transport footprint?",
    "Explain vampire energy draw.",
    "Give me a 5-minute vegan recipe.",
    "How does composting save emissions?"
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* 1. Header Area */}
      <div>
        <h2 style={{ fontFamily: 'var(--heading)', fontWeight: '800', fontSize: '2rem', color: '#fff', margin: 0 }}>
          Eco Coach AI
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Ask questions, get eco tips, or discuss how to tackle your weekly missions.
        </p>
      </div>

      {/* Chat Section */}
      <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 14rem)', minHeight: '480px' }}>
        
        {/* Chat Messages Log */}
        <div className="chat-history">
          {chatMessages.map((msg) => (
            <div 
              key={msg.id} 
              className={`chat-message ${msg.sender}`}
            >
              {msg.sender !== 'system' && (
                <div className="chat-avatar">
                  {msg.sender === 'user' ? '🧑‍💻' : '🤖'}
                </div>
              )}
              
              {msg.sender === 'system' ? (
                <div style={{ width: '100%', textAlign: 'center' }}>
                  {msg.text}
                </div>
              ) : (
                <div className="message-bubble">
                  {renderMessageText(msg.text)}
                </div>
              )}
            </div>
          ))}

          {/* Coach Typing Indicator */}
          {coachTyping && (
            <div className="chat-message coach">
              <div className="chat-avatar">🤖</div>
              <div className="message-bubble" style={{ display: 'flex', alignItems: 'center' }}>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Pills */}
        {chatMessages.length <= 2 && !coachTyping && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestion(s)}
                style={{
                  background: 'rgba(16, 185, 129, 0.05)',
                  border: '1px solid rgba(16, 185, 129, 0.15)',
                  borderRadius: '30px',
                  padding: '0.45rem 1rem',
                  fontSize: '0.8rem',
                  color: 'var(--primary-light)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.12)';
                  e.currentTarget.style.borderColor = 'var(--primary-light)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.05)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.15)';
                }}
              >
                {s} <ChevronRight size={12} />
              </button>
            ))}
          </div>
        )}

        {/* Input Bar Form */}
        <form onSubmit={handleSubmit} className="chat-input-form">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your Eco Coach anything..." 
            className="chat-input"
            disabled={coachTyping}
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={coachTyping || !input.trim()}
            style={{ padding: '0 1.25rem', borderRadius: '14px' }}
          >
            <Send size={18} />
          </button>
        </form>

      </div>
    </div>
  );
}
