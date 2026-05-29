import React, { useState } from 'react';

const SECTIONS = [
  { id: 'profile',      label: 'Profile',       icon: '👤' },
  { id: 'appearance',   label: 'Appearance',    icon: '🎨' },
  { id: 'instructions', label: 'AI Instructions', icon: '🧠' },
  { id: 'apikeys',      label: 'API Keys',      icon: '🔑' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'security',     label: 'Security',      icon: '🛡️' },
];

function Toggle({ checked, onChange }) {
  return (
    <label className="toggle-switch">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="toggle-slider" />
    </label>
  );
}

function EyeIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="icon-sm">
      {open
        ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
        : <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
      }
    </svg>
  );
}

export default function SettingsPage({
  user, customInstructions, onSaveInstructions,
  accentColor, onAccentChange, onToast
}) {
  const [activeSection, setActiveSection] = useState('profile');
  const [instructions, setInstructions] = useState(customInstructions || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_GEMINI_API_KEY ? '••••••••••••••••••••••••••' : '');
  const [notifications, setNotifications] = useState({ email: true, push: false, updates: true });

  const ACCENT_OPTIONS = [
    { id:'slate',   color:'#475569', label:'Slate Gray' },
    { id:'emerald', color:'#10B981', label:'Emerald Green' },
    { id:'cyan',    color:'#06B6D4', label:'Ocean Cyan' },
    { id:'blue',    color:'#2563EB', label:'Royal Blue' },
    { id:'amber',   color:'#D97706', label:'Amber Gold' },
  ];

  const handleSaveInstructions = () => {
    onSaveInstructions(instructions);
    onToast && onToast('success', 'Custom instructions saved!');
  };

  return (
    <div className="settings-page">
      {/* Settings sidebar nav */}
      <div className="settings-sidebar">
        <div className="settings-sidebar-title">Settings</div>
        {SECTIONS.map(s => (
          <button
            key={s.id}
            className={`settings-nav-item ${activeSection === s.id ? 'active' : ''}`}
            onClick={() => setActiveSection(s.id)}
          >
            <span>{s.icon}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="settings-content">

        {/* Profile */}
        {activeSection === 'profile' && (
          <>
            <div className="settings-section-title">Profile</div>
            <div className="settings-section-sub">Manage your account information.</div>

            <div className="settings-card">
              <div className="profile-avatar-section">
                {user?.photoURL
                  ? <img src={user.photoURL} alt="" className="profile-avatar-large" />
                  : <div className="profile-avatar-large-placeholder">{(user?.displayName || 'U').charAt(0)}</div>
                }
                <div>
                  <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text-primary)' }}>{user?.displayName || 'Nexus User'}</div>
                  <div style={{ fontSize:'0.875rem', color:'var(--text-muted)', marginTop:4 }}>{user?.email}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--success)', marginTop:6, display:'flex', alignItems:'center', gap:5 }}>
                    <span style={{ width:6, height:6, background:'var(--success)', borderRadius:'50%', display:'inline-block' }} />
                    Google account connected
                  </div>
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Display Name</div>
                  <div className="settings-row-sub">Shown in the chat sidebar</div>
                </div>
                <input className="settings-input" style={{ width:220 }} defaultValue={user?.displayName || ''} placeholder="Your name" readOnly />
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Email Address</div>
                  <div className="settings-row-sub">From your Google account</div>
                </div>
                <input className="settings-input" style={{ width:220 }} value={user?.email || ''} readOnly />
              </div>
            </div>
          </>
        )}

        {/* Appearance */}
        {activeSection === 'appearance' && (
          <>
            <div className="settings-section-title">Appearance</div>
            <div className="settings-section-sub">Customize how Nexus AI looks for you.</div>

            <div className="settings-card">
              <div className="settings-card-title">Theme</div>
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">System Appearance</div>
                  <div className="settings-row-sub">Clean light mode optimized for focus</div>
                </div>
                <Toggle checked={false} onChange={() => onToast && onToast('info', 'Light mode is currently the optimized default.')} />
              </div>
            </div>

            <div className="settings-card">
              <div className="settings-card-title">Accent Color</div>
              <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:8 }}>
                {ACCENT_OPTIONS.map(a => (
                  <div
                    key={a.id}
                    onClick={() => onAccentChange(a.id)}
                    style={{
                      display:'flex', alignItems:'center', gap:14, padding:'10px 14px',
                      borderRadius:'var(--radius-sm)',
                      background: accentColor === a.id ? 'var(--bg-accent)' : 'transparent',
                      border: `1px solid ${accentColor === a.id ? 'var(--primary-dark)' : 'var(--border)'}`,
                      cursor:'pointer', transition:'all 0.15s'
                    }}
                  >
                    <div style={{ width:24, height:24, borderRadius:'50%', background: a.color,
                      boxShadow: accentColor === a.id ? `0 0 12px ${a.color}60` : 'none',
                      border: accentColor === a.id ? '2px solid #fff' : '2px solid transparent',
                      outline: accentColor === a.id ? `2px solid ${a.color}` : 'none',
                      transition:'all 0.2s'
                    }} />
                    <span style={{ fontSize:'0.875rem', fontWeight:500, color:'var(--text-primary)' }}>{a.label}</span>
                    {accentColor === a.id && <span style={{ marginLeft:'auto', fontSize:'0.75rem', color:a.color, fontWeight:600 }}>Active</span>}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* AI Instructions */}
        {activeSection === 'instructions' && (
          <>
            <div className="settings-section-title">AI Instructions</div>
            <div className="settings-section-sub">Guide how Nexus AI responds to you.</div>

            <div className="settings-card">
              <div className="settings-card-title">Custom Instructions</div>
              <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', lineHeight:1.6, marginBottom:12 }}>
                These instructions are prepended to every conversation. Use them to set your preferred tone, expertise level, or specific formatting rules.
              </p>
              <textarea
                className="settings-textarea"
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                placeholder="Example: Always respond in a concise manner. Use bullet points for lists. When writing code, use TypeScript with clear comments..."
              />
              <div style={{ display:'flex', justifyContent:'flex-end', gap:10, marginTop:12 }}>
                <button className="settings-btn secondary" onClick={() => setInstructions('')}>Clear</button>
                <button className="settings-btn primary" onClick={handleSaveInstructions}>Save Instructions</button>
              </div>
            </div>

            <div className="settings-card">
              <div className="settings-card-title">Quick Presets</div>
              {[
                { label:'📝 Concise Writer', value:'Keep all responses brief and to the point. No fluff, no unnecessary explanations.' },
                { label:'👨‍💻 Developer Mode', value:'I am a developer. Always provide code examples. Prefer TypeScript. Add inline comments.' },
                { label:'🎓 Teacher Mode', value:'Explain everything as if I am a beginner. Use analogies and real-world examples.' },
                { label:'✍️ Creative Writer', value:'Be creative, expressive, and use vivid language. Explore ideas beyond the obvious.' },
              ].map((p, i) => (
                <button
                  key={i}
                  className="settings-btn secondary"
                  style={{ display:'block', width:'100%', textAlign:'left', marginBottom:8, padding:'10px 14px' }}
                  onClick={() => { setInstructions(p.value); onToast && onToast('success', `Preset "${p.label}" applied!`); }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </>
        )}

        {/* API Keys */}
        {activeSection === 'apikeys' && (
          <>
            <div className="settings-section-title">API Keys</div>
            <div className="settings-section-sub">Manage your AI provider keys.</div>

            <div className="settings-card">
              <div className="settings-card-title">Google Gemini API Key</div>
              <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', lineHeight:1.6, marginBottom:12 }}>
                Your API key is stored in the <code className="inline-code">VITE_GEMINI_API_KEY</code> environment variable in <code className="inline-code">.env</code>.
              </p>
              <div className="api-key-field">
                <input
                  className="api-key-input"
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="AIza..."
                />
                <button className="api-key-toggle" onClick={() => setShowApiKey(o => !o)}>
                  <EyeIcon open={showApiKey} />
                </button>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:12 }}>
                <button className="settings-btn primary" onClick={() => onToast && onToast('info', 'Update VITE_GEMINI_API_KEY in your .env file and restart the dev server.')}>
                  How to Update
                </button>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:'var(--radius-sm)', fontSize:'0.875rem', fontWeight:600, color:'var(--secondary)', border:'1px solid rgba(6,182,212,0.3)', textDecoration:'none', transition:'all 0.15s' }}
                >
                  Get API Key ↗
                </a>
              </div>
            </div>
          </>
        )}

        {/* Notifications */}
        {activeSection === 'notifications' && (
          <>
            <div className="settings-section-title">Notifications</div>
            <div className="settings-section-sub">Choose what you want to be notified about.</div>
            <div className="settings-card">
              {[
                { key:'email',   label:'Email Notifications', sub:'Receive updates via email' },
                { key:'push',    label:'Push Notifications',  sub:'Browser push alerts' },
                { key:'updates', label:'Product Updates',     sub:'New features and improvements' },
              ].map(n => (
                <div key={n.key} className="settings-row">
                  <div className="settings-row-info">
                    <div className="settings-row-label">{n.label}</div>
                    <div className="settings-row-sub">{n.sub}</div>
                  </div>
                  <Toggle
                    checked={notifications[n.key]}
                    onChange={v => { setNotifications(p => ({...p, [n.key]: v})); onToast && onToast('success', `${n.label} ${v ? 'enabled' : 'disabled'}.`); }}
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {/* Security */}
        {activeSection === 'security' && (
          <>
            <div className="settings-section-title">Security</div>
            <div className="settings-section-sub">Manage your account security settings.</div>
            <div className="settings-card">
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Authentication Method</div>
                  <div className="settings-row-sub">Signed in via Google OAuth 2.0</div>
                </div>
                <span style={{ fontSize:'0.78rem', fontWeight:600, background:'var(--success-soft)', color:'var(--success)', padding:'4px 10px', borderRadius:'var(--radius-full)', border:'1px solid rgba(34,197,94,0.2)' }}>
                  Secure
                </span>
              </div>
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Chat History Encryption</div>
                  <div className="settings-row-sub">Stored locally in your browser</div>
                </div>
                <Toggle checked={true} onChange={() => {}} />
              </div>
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Clear All Chat History</div>
                  <div className="settings-row-sub">Permanently delete all conversations</div>
                </div>
                <button className="settings-btn danger" onClick={() => onToast && onToast('warning', 'Use the delete button on individual chats in the sidebar.')}>
                  Clear All
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
