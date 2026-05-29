import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import { auth, googleProvider } from './firebase';
import { onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import MobileNav from './components/MobileNav';
import ImageGenPage from './pages/ImageGenPage';
import SettingsPage from './pages/SettingsPage';
import DashboardPage from './pages/DashboardPage';
import SubscriptionPage from './pages/SubscriptionPage';
import LandingPage from './pages/LandingPage';
import { ToastProvider, useToast } from './context/ToastContext';

const ACCENT_MAP = {
  slate:   { primary:'#475569', light:'#64748B', dark:'#334155', glow:'rgba(71,85,105,0.15)',  soft:'rgba(71,85,105,0.05)',  border:'rgba(71,85,105,0.2)' },
  emerald: { primary:'#10B981', light:'#34D399', dark:'#059669', glow:'rgba(16,185,129,0.15)',  soft:'rgba(16,185,129,0.05)',  border:'rgba(16,185,129,0.2)' },
  cyan:    { primary:'#06B6D4', light:'#22D3EE', dark:'#0891B2', glow:'rgba(6,182,212,0.15)',   soft:'rgba(6,182,212,0.05)',   border:'rgba(6,182,212,0.2)' },
  blue:    { primary:'#2563EB', light:'#60A5FA', dark:'#1E40AF', glow:'rgba(37,99,235,0.15)',   soft:'rgba(37,99,235,0.05)',   border:'rgba(37,99,235,0.2)' },
  amber:   { primary:'#D97706', light:'#FBBF24', dark:'#92400E', glow:'rgba(217,119,6,0.15)',   soft:'rgba(217,119,6,0.05)',   border:'rgba(217,119,6,0.2)' },
};

function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
function load(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }

function makeChat(greet = true) {
  return {
    id: Date.now(),
    title: 'New Chat',
    messages: greet ? [{ id: Date.now(), text: "Hello! I'm Nexus AI, powered by Gemini 2.5 Flash. How can I help you today?", sender: 'bot' }] : [],
    folderId: null,
  };
}

function AppInner() {
  const toast = useToast();
  const onToast = useCallback((type, msg) => toast[type]?.(msg), [toast]);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [pinnedChats, setPinnedChats] = useState([]);
  const [folders, setFolders] = useState([]);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('chat');

  const [customInstructions, setCustomInstructions] = useState('');
  const [accentColor, setAccentColor] = useState('blue');

  // Auth
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => { setUser(u); setAuthLoading(false); });
  }, []);

  // Load user data
  useEffect(() => {
    if (!user) { setConversations([]); setActiveChatId(null); return; }
    const uid = user.uid;
    const convs = load(`nexus_convs_${uid}`, null);
    if (convs?.length) { setConversations(convs); setActiveChatId(convs[0].id); }
    else {
      const c = makeChat(); setConversations([c]); setActiveChatId(c.id); save(`nexus_convs_${uid}`, [c]);
    }
    setPinnedChats(load(`nexus_pinned_${uid}`, []));
    setFolders(load(`nexus_folders_${uid}`, []));
    setCustomInstructions(load(`nexus_instructions_${uid}`, ''));
    setAccentColor(load(`nexus_accent_${uid}`, 'blue'));
    setSidebarOpen(window.innerWidth > 768);
  }, [user]);

  // Apply accent theme
  useEffect(() => {
    const theme = ACCENT_MAP[accentColor] || ACCENT_MAP.blue;
    const r = document.documentElement.style;
    r.setProperty('--primary', theme.primary);
    r.setProperty('--primary-light', theme.light);
    r.setProperty('--primary-dark', theme.dark);
    r.setProperty('--primary-glow', theme.glow);
    r.setProperty('--primary-soft', theme.soft);
    r.setProperty('--border-primary', theme.border);
    if (user) save(`nexus_accent_${user.uid}`, accentColor);
  }, [accentColor, user]);

  // Resize handler
  useEffect(() => {
    const h = () => { if (window.innerWidth > 768) setSidebarOpen(true); else setSidebarOpen(false); };
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  const handleSignIn = async () => {
    setAuthError(''); setSigningIn(true);
    try { await signInWithPopup(auth, googleProvider); }
    catch (err) { if (err.code !== 'auth/popup-closed-by-user') setAuthError('Sign-in failed. Please try again.'); }
    finally { setSigningIn(false); }
  };

  // Conversation ops
  const updateConvs = useCallback((convs) => {
    const next = typeof convs === 'function' ? convs : convs;
    setConversations(next);
    if (user) save(`nexus_convs_${user.uid}`, typeof next === 'function' ? next : next);
  }, [user]);

  const handleUpdateConversations = useCallback((convs) => {
    if (typeof convs === 'function') {
      setConversations(prev => {
        const next = convs(prev);
        if (user) save(`nexus_convs_${user.uid}`, next);
        return next;
      });
    } else {
      setConversations(convs);
      if (user) save(`nexus_convs_${user.uid}`, convs);
    }
  }, [user]);

  const handleNewChat = useCallback(() => {
    const c = makeChat();
    setConversations(prev => {
      const next = [c, ...prev];
      if (user) save(`nexus_convs_${user.uid}`, next);
      return next;
    });
    setActiveChatId(c.id);
    setCurrentPage('chat');
    if (window.innerWidth <= 768) setSidebarOpen(false);
  }, [user]);

  const handleDeleteChat = useCallback((chatId) => {
    setConversations(prev => {
      let next = prev.filter(c => c.id !== chatId);
      if (!next.length) { const c = makeChat(); next = [c]; setActiveChatId(c.id); }
      else if (activeChatId === chatId) setActiveChatId(next[0].id);
      if (user) save(`nexus_convs_${user.uid}`, next);
      return next;
    });
    setPinnedChats(prev => { const next = prev.filter(id => id !== chatId); if (user) save(`nexus_pinned_${user.uid}`, next); return next; });
  }, [user, activeChatId]);

  const handleRenameChat = useCallback((chatId, title) => {
    setConversations(prev => {
      const next = prev.map(c => c.id === chatId ? { ...c, title } : c);
      if (user) save(`nexus_convs_${user.uid}`, next);
      return next;
    });
  }, [user]);

  const handlePinChat = useCallback((chatId) => {
    setPinnedChats(prev => {
      const next = prev.includes(chatId) ? prev.filter(id => id !== chatId) : [chatId, ...prev];
      if (user) save(`nexus_pinned_${user.uid}`, next);
      onToast('success', prev.includes(chatId) ? 'Chat unpinned' : 'Chat pinned!');
      return next;
    });
  }, [user, onToast]);

  const handleAddFolder = useCallback((name) => {
    const folder = { id: Date.now(), name };
    setFolders(prev => {
      const next = [...prev, folder];
      if (user) save(`nexus_folders_${user.uid}`, next);
      return next;
    });
    onToast('success', `Folder "${name}" created!`);
  }, [user, onToast]);

  const handleAccentChange = useCallback((color) => {
    setAccentColor(color);
  }, []);

  const handleSaveInstructions = useCallback((val) => {
    setCustomInstructions(val);
    if (user) save(`nexus_instructions_${user.uid}`, val);
  }, [user]);

  // Auth loading
  if (authLoading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </svg>
        </div>
        <div className="auth-loading-text">Loading Nexus AI…</div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage onSignIn={handleSignIn} signingIn={signingIn} authError={authError} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'images':
        return <ImageGenPage onToast={onToast} />;
      case 'dashboard':
        return <DashboardPage user={user} conversations={conversations} />;
      case 'settings':
        return (
          <SettingsPage
            user={user}
            customInstructions={customInstructions}
            onSaveInstructions={handleSaveInstructions}
            accentColor={accentColor}
            onAccentChange={handleAccentChange}
            onToast={onToast}
          />
        );
      case 'subscription':
        return <SubscriptionPage onToast={onToast} />;
      default:
        return (
          <ChatInterface
            user={user}
            conversations={conversations}
            activeChatId={activeChatId}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(o => !o)}
            onNewChat={handleNewChat}
            customInstructions={customInstructions}
            onUpdateConversations={handleUpdateConversations}
            onNavigate={setCurrentPage}
            onToast={onToast}
          />
        );
    }
  };

  return (
    <div className="app-container">
      {sidebarOpen && window.innerWidth <= 768 && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        conversations={conversations}
        activeChatId={activeChatId}
        pinnedChats={pinnedChats}
        folders={folders}
        onSelectChat={setActiveChatId}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        onPinChat={handlePinChat}
        onAddFolder={handleAddFolder}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        accentColor={accentColor}
        onAccentChange={handleAccentChange}
        onOpenSettings={() => setCurrentPage('settings')}
      />

      <div style={{ flex:1, display:'flex', flexDirection:'column', height:'100%', overflow:'hidden', minWidth:0 }}>
        {renderPage()}
      </div>

      <MobileNav currentPage={currentPage} onNavigate={setCurrentPage} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  );
}
