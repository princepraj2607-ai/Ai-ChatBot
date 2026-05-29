import React, { useState, useRef, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

const BotIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2" ry="2"/>
    <path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
  </svg>
);
const EditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
  </svg>
);
const PinIcon = ({ filled }) => (
  <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);
const FolderIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
  </svg>
);
const PlusFolderIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    <line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/>
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const LogOutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-sm">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9"/>
  </svg>
);

const NAV_ITEMS = [
  { id: 'chat',         icon: '💬', label: 'Chat' },
  { id: 'images',       icon: '🎨', label: 'Image Gen',  badge: 'New' },
  { id: 'dashboard',    icon: '📊', label: 'Dashboard' },
  { id: 'subscription', icon: '⭐', label: 'Subscription' },
];

const ACCENT_COLORS = [
  { id: 'purple',  color: '#7C3AED' },
  { id: 'emerald', color: '#10B981' },
  { id: 'cyan',    color: '#06B6D4' },
  { id: 'blue',    color: '#3B82F6' },
  { id: 'amber',   color: '#F59E0B' },
];

export default function Sidebar({
  isOpen, onClose, user, conversations, activeChatId, pinnedChats, folders,
  onSelectChat, onNewChat, onDeleteChat, onRenameChat, onPinChat, onAddFolder,
  currentPage, onNavigate, accentColor, onAccentChange, onOpenSettings
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState({});
  const profileRef = useRef(null);
  const renameInputRef = useRef(null);

  useEffect(() => {
    const h = e => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    if (profileOpen) document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [profileOpen]);

  useEffect(() => {
    if (editingId && renameInputRef.current) { renameInputRef.current.focus(); renameInputRef.current.select(); }
  }, [editingId]);

  const startRename = (chat, e) => { e.stopPropagation(); setEditingId(chat.id); setEditText(chat.title); };
  const confirmRename = (chatId, e) => {
    if (e) e.preventDefault();
    if (editText.trim()) onRenameChat(chatId, editText.trim());
    setEditingId(null);
  };
  const handleNavItem = (id) => { onNavigate(id); if (window.innerWidth <= 768) onClose(); };
  const handleSelectChat = (id) => { onSelectChat(id); onNavigate('chat'); if (window.innerWidth <= 768) onClose(); };
  const handleAddFolder = () => {
    if (newFolderName.trim()) { onAddFolder(newFolderName.trim()); setNewFolderName(''); setShowFolderInput(false); }
  };

  const pinned = conversations.filter(c => pinnedChats?.includes(c.id));
  const unpinned = conversations.filter(c => !pinnedChats?.includes(c.id));

  const renderChat = (chat) => {
    const isActive = chat.id === activeChatId && currentPage === 'chat';
    const isEditing = chat.id === editingId;
    const isPinned = pinnedChats?.includes(chat.id);
    return (
      <div key={chat.id} className={`conv-item ${isActive ? 'active' : ''}`} onClick={() => !isEditing && handleSelectChat(chat.id)}>
        <span className="conv-icon"><BotIcon /></span>
        {isEditing ? (
          <form className="rename-form" onSubmit={e => confirmRename(chat.id, e)} onClick={e => e.stopPropagation()}>
            <input ref={renameInputRef} className="rename-input" value={editText} onChange={e => setEditText(e.target.value)} onBlur={() => confirmRename(chat.id)} />
            <button type="submit" className="conv-action-btn" style={{color:'var(--success)'}}><CheckIcon /></button>
          </form>
        ) : (
          <div className="conv-title-wrap">
            <span className="conv-title">{isPinned ? '📌 ' : ''}{chat.title}</span>
          </div>
        )}
        {!isEditing && isActive && (
          <div className="conv-actions" onClick={e => e.stopPropagation()}>
            <button className="conv-action-btn" onClick={e => { e.stopPropagation(); onPinChat(chat.id); }} title={isPinned ? 'Unpin' : 'Pin'} style={{color: isPinned ? 'var(--warning)' : undefined}}>
              <PinIcon filled={isPinned} />
            </button>
            <button className="conv-action-btn" onClick={e => startRename(chat, e)} title="Rename"><EditIcon /></button>
            <button className="conv-action-btn del" onClick={e => { e.stopPropagation(); onDeleteChat(chat.id); }} title="Delete"><TrashIcon /></button>
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
          </div>
          <span>Nexus AI</span>
        </div>
        {window.innerWidth <= 768 && <button className="close-sidebar-btn" onClick={onClose}><XIcon /></button>}
      </div>

      {/* New Chat */}
      <button className="new-chat-btn" onClick={() => { onNewChat(); if(window.innerWidth<=768) onClose(); }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="icon-sm">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        <span>New Chat</span>
      </button>

      {/* AI Tools Nav */}
      <div className="sidebar-nav">
        <div className="sidebar-nav-label">AI Tools</div>
        {NAV_ITEMS.map(item => (
          <button key={item.id} className={`nav-item ${currentPage === item.id ? 'active' : ''}`} onClick={() => handleNavItem(item.id)}>
            <span className="nav-item-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && <span className="nav-item-badge">{item.badge}</span>}
          </button>
        ))}
      </div>

      {/* Pinned Chats */}
      {pinned.length > 0 && (
        <>
          <div className="sidebar-section-label">📌 Pinned</div>
          <div className="sidebar-conversations" style={{ maxHeight: 120 }}>
            {pinned.map(renderChat)}
          </div>
        </>
      )}

      {/* Folders */}
      {folders?.length > 0 && (
        <>
          <div className="sidebar-section-label" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingRight:14 }}>
            <span>Folders</span>
          </div>
          <div style={{ padding:'0 10px' }}>
            {folders.map(folder => (
              <div key={folder.id}>
                <button
                  className="nav-item"
                  onClick={() => setExpandedFolders(p => ({ ...p, [folder.id]: !p[folder.id] }))}
                  style={{ width:'100%' }}
                >
                  <FolderIcon />
                  <span>{folder.name}</span>
                  <span style={{ marginLeft:'auto', fontSize:'0.75rem', color:'var(--text-muted)' }}>{expandedFolders[folder.id] ? '▲' : '▼'}</span>
                </button>
                {expandedFolders[folder.id] && (
                  <div style={{ paddingLeft:12 }}>
                    {conversations.filter(c => c.folderId === folder.id).map(renderChat)}
                    {conversations.filter(c => c.folderId === folder.id).length === 0 && (
                      <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', padding:'6px 10px' }}>Empty folder</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Recent Chats */}
      <div className="sidebar-section-label" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', paddingRight:14 }}>
        <span>Recent Chats</span>
        <button
          onClick={() => setShowFolderInput(p => !p)}
          title="New Folder"
          style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', padding:3, borderRadius:5, display:'flex', alignItems:'center' }}
        >
          <PlusFolderIcon />
        </button>
      </div>

      {showFolderInput && (
        <div style={{ padding:'6px 14px', display:'flex', gap:6 }}>
          <input
            className="rename-input"
            value={newFolderName}
            onChange={e => setNewFolderName(e.target.value)}
            placeholder="Folder name..."
            onKeyDown={e => { if(e.key==='Enter') handleAddFolder(); if(e.key==='Escape') setShowFolderInput(false); }}
            autoFocus
          />
          <button onClick={handleAddFolder} style={{ background:'var(--primary)', border:'none', borderRadius:6, color:'#fff', padding:'4px 8px', cursor:'pointer', fontSize:'0.78rem' }}>Add</button>
        </div>
      )}

      <div className="sidebar-conversations">
        {unpinned.filter(c => !c.folderId).map(renderChat)}
      </div>

      {/* Footer */}
      <div className="sidebar-footer" ref={profileRef}>
        <div className="credits-bar">
          <span className="credits-label">⚡ Credits Left</span>
          <span className="credits-value">540 / 1000</span>
        </div>

        {profileOpen && (
          <div className="profile-dropdown glass">
            <div className="dropdown-header">
              <span className="dropdown-name">{user?.displayName || 'Nexus User'}</span>
              <span className="dropdown-email">{user?.email}</span>
            </div>
            <div className="dropdown-divider" />
            <button className="dropdown-item" onClick={() => { onOpenSettings(); setProfileOpen(false); }}>
              <SettingsIcon /><span>Settings</span>
            </button>
            <button className="dropdown-item" onClick={() => { onNavigate('subscription'); setProfileOpen(false); }}>
              <span>⭐</span><span>Subscription</span>
            </button>
            <div className="dropdown-divider" />
            <div className="accent-picker">
              <span className="accent-label">Accent Color</span>
              <div className="accent-dots">
                {ACCENT_COLORS.map(a => (
                  <button key={a.id} className={`accent-dot ${a.id} ${accentColor === a.id ? 'active' : ''}`} style={{ background: a.color }} onClick={() => onAccentChange(a.id)} title={a.id} />
                ))}
              </div>
            </div>
            <div className="dropdown-divider" />
            <button className="dropdown-item danger" onClick={() => { signOut(auth); setProfileOpen(false); }}>
              <LogOutIcon /><span>Sign Out</span>
            </button>
          </div>
        )}

        <div className={`user-trigger ${profileOpen ? 'active' : ''}`} onClick={() => setProfileOpen(o => !o)}>
          {user?.photoURL
            ? <img src={user.photoURL} alt={user.displayName} className="user-avatar-img" />
            : <div className="user-avatar-placeholder">{(user?.displayName || 'U').charAt(0).toUpperCase()}</div>
          }
          <div className="user-info">
            <span className="user-name">{user?.displayName || 'Nexus User'}</span>
            <span className="user-email">{user?.email}</span>
          </div>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="icon-sm user-chevron">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </aside>
  );
}
