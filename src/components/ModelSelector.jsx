import React, { useState, useEffect, useRef } from 'react';

const MODELS = [
  { id: 'gemini', name: 'Gemini 2.5 Flash', icon: '✦', desc: 'Google · Fast & Smart', speed: 4, smart: 5, available: true },
  { id: 'gpt5',   name: 'GPT-5',            icon: '⬡', desc: 'OpenAI · Coming Soon', speed: 3, smart: 5, available: false },
  { id: 'claude', name: 'Claude 4',          icon: '◆', desc: 'Anthropic · Coming Soon', speed: 4, smart: 5, available: false },
  { id: 'deep',   name: 'DeepSeek R2',       icon: '◉', desc: 'DeepSeek · Coming Soon', speed: 3, smart: 4, available: false },
  { id: 'llama',  name: 'Llama 4',           icon: '◎', desc: 'Meta AI · Coming Soon', speed: 5, smart: 3, available: false },
];

function Dots({ count, color }) {
  return (
    <span style={{ display:'flex', gap:2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} style={{ width:5, height:5, borderRadius:'50%', background: i < count ? color : '#e2e8f0', display:'inline-block' }} />
      ))}
    </span>
  );
}

export default function ModelSelector({ onToast }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(MODELS[0]);
  const ref = useRef(null);

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    if (open) document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const handleSelect = (model) => {
    if (!model.available) { onToast?.('info', `${model.name} is coming soon!`); setOpen(false); return; }
    setSelected(model); setOpen(false);
  };

  return (
    <div className="model-selector" ref={ref}>
      <button className="model-trigger" onClick={() => setOpen(o => !o)}>
        <span className="model-trigger-icon">{selected.icon}</span>
        <span>{selected.name}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="icon-sm model-trigger-chevron">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="model-dropdown glass">
          {MODELS.map((model, i) => (
            <React.Fragment key={model.id}>
              {i === 1 && <div className="model-divider" />}
              <button className={`model-option ${selected.id === model.id ? 'selected' : ''}`} onClick={() => handleSelect(model)}>
                <span className="model-option-icon">{model.icon}</span>
                <span className="model-option-info">
                  <span className="model-option-name">{model.name}</span>
                  <span className="model-option-desc">{model.desc}</span>
                </span>
                <span className="model-option-badges">
                  {!model.available
                    ? <span className="model-badge soon">Soon</span>
                    : (
                      <span style={{ display:'flex', flexDirection:'column', gap:3, alignItems:'flex-end' }}>
                        <Dots count={model.speed} color="#22C55E" />
                        <Dots count={model.smart} color="#7C3AED" />
                      </span>
                    )
                  }
                </span>
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
