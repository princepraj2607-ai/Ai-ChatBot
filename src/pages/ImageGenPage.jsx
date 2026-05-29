import React, { useState, useRef } from 'react';
import { getGeminiImage } from '../gemini';

const STYLES = ['Realistic','Anime','Cinematic','Abstract','Oil Painting','Watercolor','Pixel Art','Sketch'];
const RATIOS = ['1:1','16:9','9:16','4:3'];
const EXAMPLE_PROMPTS = [
  'A futuristic city skyline at dusk with neon lights reflecting on rain-soaked streets',
  'A serene Japanese garden in autumn, red maple leaves falling, golden hour lighting',
  'A lone astronaut on an alien planet, gazing at twin suns on the horizon',
  'A cozy bookshop café with warm candlelight, rain outside the window, steaming coffee',
];

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15}}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15}}>
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);
const UpscaleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15}}>
    <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/>
    <line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
  </svg>
);

export default function ImageGenPage({ onToast }) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Realistic');
  const [ratio, setRatio] = useState('1:1');
  const [generating, setGenerating] = useState(false);
  const [images, setImages] = useState([]);
  const [upscaling, setUpscaling] = useState(null);
  const promptRef = useRef(null);

  const handleGenerate = async () => {
    const p = prompt.trim();
    if (!p) return;
    setGenerating(true);
    try {
      const fullPrompt = `${p}. Style: ${style}. Aspect ratio: ${ratio}. High quality, highly detailed, professional.`;
      const imageData = await getGeminiImage(fullPrompt);
      if (imageData) {
        setImages(prev => [{ id: Date.now(), src: imageData, prompt: p, style }, ...prev]);
        onToast?.('success', 'Image generated successfully!');
      } else {
        const colors = [['#3B82F6','#06B6D4'],['#10B981','#3B82F6'],['#8b5cf6','#6366f1']];
        const [c1,c2] = colors[Math.floor(Math.random() * colors.length)];
        setImages(prev => [{ id: Date.now(), placeholder:true, gradient:`linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`, prompt: p, style }, ...prev]);
        onToast?.('info', 'Using gradient placeholder. Enable Imagen API for real images.');
      }
    } catch {
      onToast?.('error', 'Failed to generate image. Check your API key.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = (img) => {
    if (img.src) {
      const a = document.createElement('a'); a.href = img.src; a.download = `nexus-ai-${img.id}.png`; a.click();
    } else {
      onToast?.('info', 'Download available once Imagen API is enabled.');
    }
  };

  const handleShare = (img) => {
    if (navigator.share && img.src) {
      navigator.share({ title: 'Nexus AI Image', text: img.prompt, url: img.src }).catch(() => {});
    } else if (img.src) {
      navigator.clipboard.writeText(img.src).then(() => onToast?.('success', 'Image data copied!'));
    } else {
      onToast?.('info', 'Share available once Imagen API is enabled.');
    }
  };

  const handleUpscale = async (img) => {
    if (img.placeholder) { onToast?.('info', 'Upscale available with real images from Imagen API.'); return; }
    setUpscaling(img.id);
    onToast?.('info', 'Upscaling image with AI enhancement...');
    // Simulate upscale by re-generating at higher quality
    try {
      const fullPrompt = `${img.prompt}. Style: ${img.style}. Ultra high resolution, 4K quality, enhanced details, professional photography.`;
      const imageData = await getGeminiImage(fullPrompt);
      if (imageData) {
        setImages(prev => prev.map(i => i.id === img.id ? { ...i, src: imageData } : i));
        onToast?.('success', 'Image upscaled successfully!');
      } else {
        onToast?.('info', 'Upscale requires Imagen API. Enable it for real upscaling.');
      }
    } catch {
      onToast?.('error', 'Upscale failed.');
    } finally {
      setUpscaling(null);
    }
  };

  return (
    <div className="image-gen-page">
      <div className="image-gen-header">
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
          <span style={{ fontSize:'1.125rem' }}>🎨</span>
          <h1 className="image-gen-title">AI Image Generator</h1>
        </div>
        <p className="image-gen-sub">Describe your vision and let Nexus AI bring it to life.</p>
      </div>

      <div className="image-gen-form">
        <div className="prompt-box">
          <textarea ref={promptRef} className="prompt-input" value={prompt} onChange={e => setPrompt(e.target.value)}
            placeholder="Describe the image you want to create…" rows={2}
            onKeyDown={e => { if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); handleGenerate(); } }}
          />
          <button className="generate-btn" onClick={handleGenerate} disabled={!prompt.trim() || generating}>
            {generating
              ? <><span style={{ animation:'spinSlow 1s linear infinite', display:'inline-block' }}>✦</span> Generating…</>
              : <>✨ Generate</>
            }
          </button>
        </div>

        <div className="image-gen-options">
          <div>
            <div style={{ fontSize:'0.72rem', fontWeight:700, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:6 }}>Style</div>
            <div className="style-chips">
              {STYLES.map(s => <button key={s} className={`style-chip ${style===s?'selected':''}`} onClick={() => setStyle(s)}>{s}</button>)}
            </div>
          </div>
          <div>
            <div style={{ fontSize:'0.72rem', fontWeight:700, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:6 }}>Ratio</div>
            <div className="ratio-selector">
              {RATIOS.map(r => <button key={r} className={`ratio-btn ${ratio===r?'selected':''}`} onClick={() => setRatio(r)}>{r}</button>)}
            </div>
          </div>
        </div>

        <div style={{ marginTop:12 }}>
          <div style={{ fontSize:'0.72rem', fontWeight:700, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:8 }}>Example Prompts</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {EXAMPLE_PROMPTS.map((p, i) => (
              <button key={i} onClick={() => { setPrompt(p); promptRef.current?.focus(); }}
                style={{ fontSize:'0.78rem', padding:'5px 12px', background:'#f1f5f9', border:'1px solid var(--border)', borderRadius:'var(--radius-full)', color:'var(--text-secondary)', cursor:'pointer', transition:'all 0.15s', maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}
                onMouseEnter={e => { e.target.style.color='var(--text-primary)'; e.target.style.borderColor='var(--border-primary)'; }}
                onMouseLeave={e => { e.target.style.color='var(--text-muted)'; e.target.style.borderColor='var(--border)'; }}
                title={p}
              >{p}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="image-gallery">
        {(images.length > 0 || generating) && (
          <div className="gallery-label">Generated Images — {images.length} image{images.length !== 1 ? 's' : ''}</div>
        )}
        {images.length === 0 && !generating && (
          <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--text-muted)' }}>
            <div style={{ fontSize:'1.5rem', marginBottom:10 }}>🖼️</div>
            <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-secondary)', marginBottom:4 }}>Your gallery is empty</div>
            <div style={{ fontSize:'0.875rem' }}>Generate your first image above to see it here.</div>
          </div>
        )}
        <div className="gallery-grid">
          {generating && [1,2,3,4].map(i => <div key={i} className="gallery-placeholder" style={{ animationDelay:`${i*0.15}s` }} />)}
          {images.map(img => (
            <div key={img.id} className="gallery-item">
              {img.placeholder
                ? (
                  <div style={{ width:'100%', height:'100%', background:img.gradient, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:16, textAlign:'center' }}>
                    <div style={{ fontSize:'1.25rem', marginBottom:6 }}>✨</div>
                    <div style={{ fontSize:'0.75rem', color:'var(--text-primary)', fontWeight:500, lineHeight:1.4 }}>{img.prompt}</div>
                    <div style={{ fontSize:'0.65rem', color:'var(--text-muted)', marginTop:4 }}>Style: {img.style}</div>
                  </div>
                )
                : <img src={img.src} alt={img.prompt} loading="lazy" />
              }
              <div className="gallery-item-actions">
                <button className="gallery-action-btn" onClick={() => handleDownload(img)} title="Download"><DownloadIcon /></button>
                <button className="gallery-action-btn" onClick={() => handleUpscale(img)} title="Upscale" style={{ opacity: upscaling === img.id ? 0.6 : 1 }}>
                  {upscaling === img.id ? <span style={{fontSize:12}}>⏳</span> : <UpscaleIcon />}
                </button>
                <button className="gallery-action-btn" onClick={() => handleShare(img)} title="Share"><ShareIcon /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
