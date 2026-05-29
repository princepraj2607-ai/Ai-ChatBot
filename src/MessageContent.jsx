import React, { useState } from 'react';

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-lang">{language || 'code'}</span>
        <button className={`code-copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
          {copied ? '✓ Copied!' : '⎘ Copy code'}
        </button>
      </div>
      <pre className="code-block-pre"><code>{code}</code></pre>
    </div>
  );
}

function parseInline(text) {
  if (!text) return [];
  let tokens = [{ type: 'text', content: text }];
  // inline code
  tokens = tokens.flatMap(t => {
    if (t.type !== 'text') return t;
    return t.content.split(/(`[^`]+`)/g).map(p =>
      p.startsWith('`') && p.endsWith('`') ? { type: 'code', content: p.slice(1,-1) } : { type: 'text', content: p }
    );
  });
  // bold
  tokens = tokens.flatMap(t => {
    if (t.type !== 'text') return t;
    return t.content.split(/(\*\*[^*]+\*\*)/g).map(p =>
      p.startsWith('**') && p.endsWith('**') ? { type: 'bold', content: p.slice(2,-2) } : { type: 'text', content: p }
    );
  });
  // italic
  tokens = tokens.flatMap(t => {
    if (t.type !== 'text') return t;
    return t.content.split(/(\*[^*]+\*)/g).map(p =>
      p.startsWith('*') && p.endsWith('*') ? { type: 'italic', content: p.slice(1,-1) } : { type: 'text', content: p }
    );
  });
  return tokens.map((t, i) => {
    switch(t.type) {
      case 'code': return <code key={i} className="inline-code">{t.content}</code>;
      case 'bold': return <strong key={i}>{t.content}</strong>;
      case 'italic': return <em key={i}>{t.content}</em>;
      default: return t.content;
    }
  });
}

export default function MessageContent({ text }) {
  if (!text) return null;
  const parts = text.split(/(```\w*\n[\s\S]*?\n```)/g);
  const blocks = [];
  parts.forEach((part, bi) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const match = part.match(/^```(\w*)\n([\s\S]*?)\n```$/);
      if (match) blocks.push(<CodeBlock key={`cb-${bi}`} language={match[1]} code={match[2]} />);
      else blocks.push(<pre key={`cb-${bi}`}><code>{part}</code></pre>);
    } else {
      const lines = part.split('\n');
      let list = null;
      const flush = (k) => {
        if (list) {
          const Tag = list.type;
          blocks.push(<Tag key={k}>{list.items.map((it,i) => <li key={i}>{parseInline(it)}</li>)}</Tag>);
          list = null;
        }
      };
      lines.forEach((line, li) => {
        const t = line.trim();
        if (t.startsWith('### ')) { flush(`f-${bi}-${li}`); blocks.push(<h3 key={`h3-${bi}-${li}`}>{parseInline(t.slice(4))}</h3>); }
        else if (t.startsWith('## ')) { flush(`f-${bi}-${li}`); blocks.push(<h2 key={`h2-${bi}-${li}`}>{parseInline(t.slice(3))}</h2>); }
        else if (t.startsWith('# ')) { flush(`f-${bi}-${li}`); blocks.push(<h1 key={`h1-${bi}-${li}`}>{parseInline(t.slice(2))}</h1>); }
        else if (t.startsWith('- ') || t.startsWith('* ')) {
          const content = t.slice(2);
          if (!list || list.type !== 'ul') { flush(`f-${bi}-${li}`); list = { type: 'ul', items: [content] }; }
          else list.items.push(content);
        } else if (/^\d+\.\s/.test(t)) {
          const content = t.replace(/^\d+\.\s/, '');
          if (!list || list.type !== 'ol') { flush(`f-${bi}-${li}`); list = { type: 'ol', items: [content] }; }
          else list.items.push(content);
        } else if (t === '') { flush(`f-${bi}-${li}`); }
        else { flush(`f-${bi}-${li}`); blocks.push(<p key={`p-${bi}-${li}`}>{parseInline(line)}</p>); }
      });
      flush(`fe-${bi}`);
    }
  });
  return <div className="md-content">{blocks}</div>;
}
