import React, { useState, useEffect, useRef, useCallback } from 'react';
import MessageContent from '../MessageContent';
import ModelSelector from './ModelSelector';
import VoiceButton, { speakText, stopSpeaking } from './VoiceButton';
import FileUpload from './FileUpload';
import { getGeminiReplyStream } from '../gemini';

const SUGGESTIONS = [
  { label: 'Explain React hooks', subtext: 'in simple terms', prompt: 'Explain React hooks to a beginner in simple, clear terms with examples.' },
  { label: 'Write a JS function', subtext: 'to reverse a string', prompt: 'Write a JavaScript function to reverse a string and explain how it works.' },
  { label: 'Draft a professional email', subtext: 'requesting time off', prompt: 'Draft a polite and professional email to my manager requesting 2 days of time off.' },
  { label: 'Plan a 3-day Tokyo trip', subtext: 'with hidden gems', prompt: 'Create a detailed 3-day travel itinerary for Tokyo including hidden gems and local food spots.' },
];

const SLASH_COMMANDS = [
  { cmd: '/image', desc: 'Generate an image', page: 'images' },
  { cmd: '/summarize', desc: 'Summarize a document', page: null },
  { cmd: '/code', desc: 'Write code', page: null },
  { cmd: '/translate', desc: 'Translate text', page: null },
];

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);
const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon">
    <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);
const BotIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2" ry="2"/>
    <path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
  </svg>
);
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);
const RefreshIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);
const SpeakIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
  </svg>
);
const AttachIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
  </svg>
);

export default function ChatInterface({
  user, conversations, activeChatId, sidebarOpen,
  onToggleSidebar, onNewChat, customInstructions, onUpdateConversations,
  onNavigate, onToast
}) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChat = conversations.find(c => c.id === activeChatId) || null;
  const messages = activeChat?.messages || [];

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping, streamingText]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const saveConvs = useCallback((convs) => {
    if (user) localStorage.setItem(`nexus_conversations_${user.uid}`, JSON.stringify(convs));
    onUpdateConversations(convs);
  }, [user, onUpdateConversations]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInput(val);
    setShowSlash(val.startsWith('/') && val.length > 0);
  };

  const handleSlashSelect = (item) => {
    if (item.page) { onNavigate(item.page); setInput(''); }
    else setInput(item.cmd + ' ');
    setShowSlash(false);
    textareaRef.current?.focus();
  };

  const handleSend = async (e, overrideText = null) => {
    if (e) e.preventDefault();
    const text = (overrideText || input).trim();
    if (!text || isTyping || !activeChat) return;

    if (text === '/image' || text.startsWith('/image ')) { onNavigate('images'); setInput(''); return; }

    let fullText = text;
    if (attachedFiles.length > 0) {
      const ctx = attachedFiles.map(f => f.content?.length < 10000 ? `\n\n[File: ${f.name}]\n${f.content}` : `\n\n[File: ${f.name}]`).join('');
      fullText = text + ctx;
    }

    const displayMsg = { id: Date.now(), text, sender: 'user' };

    const withUser = conversations.map(c => {
      if (c.id !== activeChatId) return c;
      const autoTitle = c.title === 'New Chat' && c.messages.length <= 1
        ? (text.length > 28 ? text.slice(0, 28) + '…' : text)
        : c.title;
      return { ...c, title: autoTitle, messages: [...c.messages, displayMsg] };
    });
    saveConvs(withUser);
    setInput('');
    setAttachedFiles([]);
    setShowSlash(false);
    setIsTyping(true);
    setStreamingText('');
    stopSpeaking();

    try {
      let fullReply = '';
      await getGeminiReplyStream(activeChat.messages, fullText, customInstructions, (chunk) => {
        fullReply += chunk;
        setStreamingText(fullReply);
      });
      const botMsg = { id: Date.now() + 1, text: fullReply || 'No response received.', sender: 'bot' };
      onUpdateConversations(prev => {
        const next = prev.map(c => {
          if (c.id !== activeChatId) return c;
          const hasUser = c.messages.some(m => m.id === displayMsg.id);
          return { ...c, messages: hasUser ? [...c.messages, botMsg] : [...c.messages, displayMsg, botMsg] };
        });
        if (user) localStorage.setItem(`nexus_conversations_${user.uid}`, JSON.stringify(next));
        return next;
      });
    } catch (err) {
      const errMsg = { id: Date.now() + 1, text: "Sorry, I couldn't reach the AI. Check your API key in the `.env` file.", sender: 'bot' };
      onUpdateConversations(prev => {
        const next = prev.map(c => c.id !== activeChatId ? c : { ...c, messages: [...c.messages, errMsg] });
        if (user) localStorage.setItem(`nexus_conversations_${user.uid}`, JSON.stringify(next));
        return next;
      });
      onToast?.('error', 'Failed to reach AI. Check your API key.');
    } finally {
      setIsTyping(false);
      setStreamingText('');
    }
  };

  const handleCopy = async (text, id) => {
    try { await navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); } catch {}
  };

  const handleSpeak = (text, id) => {
    if (speakingId === id) { stopSpeaking(); setSpeakingId(null); return; }
    stopSpeaking();
    setSpeakingId(id);
    speakText(text);
    // Auto-clear speaking state
    const words = text.split(' ').length;
    setTimeout(() => setSpeakingId(null), Math.max(words * 400, 3000));
  };

  const handleRegenerate = () => {
    const lastUser = [...messages].reverse().find(m => m.sender === 'user');
    if (lastUser) handleSend(null, lastUser.text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }
    if (e.key === 'Escape') setShowSlash(false);
  };

  const filteredSlash = SLASH_COMMANDS.filter(s => s.cmd.startsWith(input.toLowerCase()) || s.desc.toLowerCase().includes(input.slice(1).toLowerCase()));

  return (
    <div className="chat-interface">
      <header className="chat-header">
        <div className="header-left">
          <button className="toggle-sidebar-btn" onClick={onToggleSidebar} title="Toggle Sidebar"><MenuIcon /></button>
          <div className="header-title">
            <h1>{activeChat ? activeChat.title : 'Nexus AI'}</h1>
            <div className="header-status"><span className="status-dot" />Online · Gemini 2.5 Flash</div>
          </div>
        </div>
        <div className="header-right">
          <ModelSelector onToast={onToast} />
          <button className="header-new-chat" onClick={onNewChat}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="icon-sm">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            <span>New</span>
          </button>
        </div>
      </header>

      <div className="chat-messages">
        {messages.length <= 1 && !isTyping && (
          <div className="welcome-screen">
            <div className="welcome-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </div>
            <h2 className="welcome-title">What can I help you with?</h2>
            <p className="welcome-sub">Ask me anything — code, writing, analysis, or creative ideas. Type <code>/image</code> to generate images.</p>
            <div className="suggestions-grid">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} className="suggestion-card" onClick={() => handleSend(null, s.prompt)}>
                  <span className="suggestion-title">{s.label}</span>
                  <span className="suggestion-sub">{s.subtext}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`message-row ${msg.sender === 'user' ? 'user-row' : 'bot-row'}`}>
            <div className="message-inner">
              <div className={`msg-avatar ${msg.sender === 'bot' ? 'bot-avatar' : 'user-avatar'}`}>
                {msg.sender === 'bot'
                  ? <BotIcon />
                  : user?.photoURL
                    ? <img src={user.photoURL} alt="" style={{width:34,height:34,borderRadius:10,objectFit:'cover'}} />
                    : <span style={{fontSize:'0.85rem',fontWeight:700,color:'#fff'}}>{(user?.displayName||'U').charAt(0)}</span>
                }
              </div>
              <div className="msg-bubble">
                {msg.sender === 'user'
                  ? <div className="user-bubble">{msg.text}</div>
                  : (
                    <>
                      <div className="bot-text md-content"><MessageContent text={msg.text} /></div>
                      <div className="msg-actions">
                        <button className={`msg-action-btn ${copiedId === msg.id ? 'copied' : ''}`} onClick={() => handleCopy(msg.text, msg.id)}>
                          <CopyIcon /><span>{copiedId === msg.id ? 'Copied!' : 'Copy'}</span>
                        </button>
                        <button className="msg-action-btn" onClick={handleRegenerate}>
                          <RefreshIcon /><span>Regenerate</span>
                        </button>
                        <button className={`msg-action-btn ${speakingId === msg.id ? 'copied' : ''}`} onClick={() => handleSpeak(msg.text, msg.id)}>
                          <SpeakIcon /><span>{speakingId === msg.id ? '⏹ Stop' : '▶ Read'}</span>
                        </button>
                      </div>
                    </>
                  )
                }
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="bot-row message-row">
            <div className="message-inner">
              <div className="msg-avatar bot-avatar"><BotIcon /></div>
              <div className="msg-bubble">
                {streamingText
                  ? <div className="bot-text md-content"><MessageContent text={streamingText} /><span className="hero-typing-cursor" /></div>
                  : <div className="typing-dots"><div className="typing-dot"/><div className="typing-dot"/><div className="typing-dot"/></div>
                }
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        {attachedFiles.length > 0 && (
          <div className="file-preview-list">
            {attachedFiles.map((f, i) => (
              <div key={i} className="file-preview-chip">
                <span className="file-preview-icon">{f.type?.startsWith('image/') ? '🖼️' : '📄'}</span>
                <span className="file-preview-name">{f.name}</span>
                <button className="file-remove-btn" onClick={() => setAttachedFiles(prev => prev.filter((_, idx) => idx !== i))}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="icon-sm">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <div style={{ position:'relative', maxWidth:840, margin:'0 auto' }}>
          {showSlash && filteredSlash.length > 0 && (
            <div className="slash-suggestions">
              {filteredSlash.map(item => (
                <button key={item.cmd} className="slash-item" onClick={() => handleSlashSelect(item)}>
                  <span className="slash-cmd">{item.cmd}</span>
                  <span className="slash-desc">{item.desc}</span>
                </button>
              ))}
            </div>
          )}
          <form onSubmit={handleSend}>
            <div className="chat-input-box">
              <textarea ref={textareaRef} className="chat-input" value={input} onChange={handleInputChange} onKeyDown={handleKeyDown}
                placeholder="Message Nexus AI… (Shift+Enter for new line)" disabled={isTyping} rows={1} />
              <div className="input-actions">
                <button type="button" className="input-action-btn" onClick={() => setShowFileUpload(true)} title="Attach file"><AttachIcon /></button>
                <VoiceButton onTranscript={t => setInput(prev => prev + (prev ? ' ' : '') + t)} disabled={isTyping} />
                <button type="submit" className="send-btn" disabled={!input.trim() || isTyping}><SendIcon /></button>
              </div>
            </div>
          </form>
        </div>
        <div className="input-footer">Nexus is powered by Gemini. Verify important information independently.</div>
      </div>

      {showFileUpload && (
        <FileUpload onFilesSelected={files => setAttachedFiles(prev => [...prev, ...files])} onClose={() => setShowFileUpload(false)} />
      )}
    </div>
  );
}
