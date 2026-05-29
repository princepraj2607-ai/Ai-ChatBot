import React, { useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const FEATURES = [
  { icon: '💬', title: 'AI Chat',          desc: 'Powered by Gemini 2.5 Flash. Ask anything, get smart, nuanced answers instantly.' },
  { icon: '🎨', title: 'Image Generation', desc: 'Create stunning AI-generated images with just a text prompt.' },
  { icon: '🎤', title: 'Voice Assistant',  desc: 'Speak naturally. Your voice is converted to text and sent to the AI.' },
  { icon: '📂', title: 'File Upload',      desc: 'Attach PDFs, DOCX, images, and TXT files to enrich your conversations.' },
  { icon: '🧠', title: 'AI Memory',        desc: 'Full conversation history synced to your account and available anywhere.' },
  { icon: '⚡', title: 'Fast & Premium',   desc: 'Streaming responses, clean light UI, and smooth subtle animations.' },
];

export default function LandingPage({ onSignIn, signingIn, authError }) {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className="landing-page">
      {/* Background orbs */}
      <div className="landing-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <div className="landing-logo-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
          </div>
          <span>Nexus AI</span>
        </div>
        <div style={{ display:'flex', gap: 10 }}>
          <button className="landing-nav-btn ghost" onClick={() => setShowLogin(true)}>Sign In</button>
          <button className="landing-nav-btn primary" onClick={() => setShowLogin(true)}>
            Start Free →
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          Powered by Google Gemini 2.5 Flash
        </div>

        <h1 className="hero-title">
          The Future of Intelligence,<br />
          <span className="gradient-text">Refined.</span>
        </h1>

        <p className="hero-sub">
          Experience the next generation of AI workspace. A unified environment designed for elite performance, creativity, and absolute focus.
        </p>

        <div className="hero-actions">
          <button className="hero-btn primary" onClick={() => setShowLogin(true)}>
            🚀 Start for Free
          </button>
          <button className="hero-btn ghost" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior:'smooth' })}>
            ▷ See Features
          </button>
        </div>

        {/* Floating feature cards */}
        <div className="hero-cards">
          {[
            { icon:'💬', text:'AI Chat' },
            { icon:'🎨', text:'Image Gen' },
            { icon:'🎤', text:'Voice Input' },
            { icon:'📂', text:'File Upload' },
          ].map((c, i) => (
            <div key={i} className="hero-card">
              <span className="hero-card-icon">{c.icon}</span>
              <span style={{fontSize:'0.875rem',fontWeight:600,color:'var(--text-primary)'}}>{c.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="features-label">What's inside</div>
        <h2 className="features-title">Precision Tools for Modern Minds</h2>
        <p className="features-sub">A curated suite of capabilities powered by the planet's most advanced language models.</p>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="feature-icon" style={{
                background: i % 3 === 0 ? 'var(--primary-soft)' : i % 3 === 1 ? 'rgba(13,148,136,0.08)' : 'var(--success-soft)'
              }}>
                {f.icon}
              </div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Login Modal */}
      {showLogin && (
        <div className="modal-backdrop" onClick={() => setShowLogin(false)}>
          <div className="landing-login-box" onClick={e => e.stopPropagation()}>
            <div className="login-logo-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </div>
            <h2 className="login-title">Welcome to Nexus AI</h2>
            <p className="login-sub">Sign in with Google to access your personalized AI workspace and chat history.</p>

            <button
              className="google-sign-btn"
              onClick={onSignIn}
              disabled={signingIn}
              id="google-sign-in-btn"
            >
              <GoogleIcon />
              {signingIn ? 'Opening secure portal…' : 'Continue with Google'}
            </button>

            {authError && <div className="login-error">{authError}</div>}

            <p className="login-terms">
              By signing in, you agree to our Terms of Service and Privacy Policy. Your data is encrypted and never sold.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
