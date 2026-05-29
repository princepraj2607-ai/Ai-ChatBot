import React, { useState, useEffect, useRef } from 'react';

export default function VoiceButton({ onTranscript, disabled }) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSupported(!!SR);
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join('');
      onTranscript(transcript);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    return () => rec.abort();
  }, [onTranscript]);

  const toggle = () => {
    if (!supported || disabled) return;
    if (listening) { recognitionRef.current?.stop(); setListening(false); }
    else { try { recognitionRef.current?.start(); setListening(true); } catch {} }
  };

  if (!supported) return null;

  return (
    <>
      <button
        type="button"
        className={`input-action-btn ${listening ? 'voice-active' : ''}`}
        onClick={toggle}
        disabled={disabled}
        title={listening ? 'Stop listening' : 'Voice input'}
      >
        {listening ? (
          <svg viewBox="0 0 24 24" fill="currentColor" className="icon">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        )}
      </button>
      {listening && (
        <div className="voice-listening-overlay">
          <div className="voice-waves">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="voice-bar" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
          <span className="voice-label">Listening…</span>
          <button className="voice-stop-btn" onClick={toggle}>Stop</button>
        </div>
      )}
    </>
  );
}

// Standalone TTS helper
export function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const clean = text.replace(/[#*`>]/g, '').replace(/\n+/g, ' ');
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
