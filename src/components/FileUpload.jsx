import React, { useState, useRef } from 'react';

export default function FileUpload({ onFilesSelected, onClose }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef(null);

  const handleFiles = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setProgress(0);
    const results = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setProgress(Math.round(((i + 0.5) / files.length) * 100));
      try {
        const content = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          if (file.type.startsWith('image/')) {
            reader.onload = e => resolve(`[Image: ${file.name}]`);
          } else {
            reader.onload = e => resolve(e.target.result);
          }
          reader.onerror = reject;
          file.type.startsWith('image/') ? reader.readAsDataURL(file) : reader.readAsText(file);
        });
        results.push({ name: file.name, type: file.type, size: file.size, content });
      } catch {}
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    setTimeout(() => { setUploading(false); onFilesSelected(results); onClose(); }, 300);
  };

  return (
    <div className="file-upload-modal" onClick={onClose}>
      <div className="file-upload-box glass" onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <div>
            <div style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)' }}>Attach Files</div>
            <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:2 }}>Add context to your conversation</div>
          </div>
          <button onClick={onClose} style={{ padding:6, borderRadius:8, color:'var(--text-muted)', background:'none', border:'none', cursor:'pointer' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="icon">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(Array.from(e.dataTransfer.files)); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.gif,.webp" style={{ display:'none' }} onChange={e => handleFiles(Array.from(e.target.files))} />
          <div className="drop-icon">📂</div>
          <div className="drop-title">Drop files here</div>
          <div className="drop-sub">or click to browse</div>
          <div className="drop-types">
            {['PDF','DOCX','TXT','PNG','JPG'].map(t => <span key={t} className="drop-type">{t}</span>)}
          </div>
        </div>
        {uploading && (
          <div className="upload-progress">
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
              <span style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>Reading files…</span>
              <span style={{ fontSize:'0.78rem', color:'var(--text-secondary)', fontWeight:600 }}>{progress}%</span>
            </div>
            <div className="upload-progress-bar"><div className="upload-progress-fill" style={{ width:`${progress}%` }} /></div>
          </div>
        )}
        <div style={{ marginTop:16, fontSize:'0.75rem', color:'var(--text-muted)', textAlign:'center' }}>
          Files are read locally — nothing uploaded to external servers.
        </div>
      </div>
    </div>
  );
}
