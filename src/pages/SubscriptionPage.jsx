import React, { useState } from 'react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    badge: null,
    credits: 100,
    features: [
      '100 AI messages/month',
      'Basic chat features',
      'File upload (up to 5MB)',
      'Voice input',
      'Community support',
    ],
    unavailable: ['Image generation', 'Priority speed', 'Custom instructions', 'Chat folders', 'API access'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$9',
    period: '/month',
    badge: 'Most Popular',
    credits: 1000,
    features: [
      '1,000 AI messages/month',
      'Image generation (50/month)',
      'Priority response speed',
      'Custom AI instructions',
      'Chat folders & pinning',
      'File upload (up to 50MB)',
      'Email support',
    ],
    unavailable: ['Unlimited images', 'API access'],
  },
  {
    id: 'ultra',
    name: 'Ultra',
    price: '$29',
    period: '/month',
    badge: 'Best Value',
    credits: 99999,
    features: [
      'Unlimited AI messages',
      'Unlimited image generation',
      'Fastest response speed',
      'All Pro features',
      'API access',
      'Advanced analytics',
      'Priority support',
      'Early access to new models',
    ],
    unavailable: [],
  },
];

export default function SubscriptionPage({ onToast }) {
  const [currentPlan] = useState('pro');
  const [billing, setBilling] = useState('monthly');
  const creditsUsed = 460;
  const creditsTotal = 1000;
  const pct = Math.round((creditsUsed / creditsTotal) * 100);

  return (
    <div className="subscription-page">
      <h1 className="subscription-title">Subscription</h1>
      <p className="subscription-sub">Manage your plan and usage.</p>

      <div className="usage-card">
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <span style={{ fontSize:'0.65rem', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em', background:'var(--primary)', color:'#fff', padding:'3px 10px', borderRadius:'var(--radius-full)' }}>Pro Plan</span>
              <span style={{ fontSize:'0.7rem', color:'var(--success)', fontWeight:600 }}>Active</span>
            </div>
            <div style={{ display:'flex', alignItems:'baseline', gap:6, marginBottom:4 }}>
              <span className="usage-credits-big">{creditsUsed}</span>
              <span style={{ fontSize:'0.8125rem', color:'var(--text-muted)' }}>/ {creditsTotal} credits used</span>
            </div>
            <div className="usage-bar" style={{ maxWidth:280 }}>
              <div className="usage-bar-fill" style={{ width:`${pct}%` }} />
            </div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:6 }}>{creditsTotal - creditsUsed} credits remaining · Resets in 12 days</div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:4 }}>Next billing</div>
            <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-primary)' }}>June 21, 2026</div>
            <div style={{ fontSize:'0.8125rem', color:'var(--text-secondary)', marginTop:2 }}>$9.00 / month</div>
          </div>
        </div>
      </div>

      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:12, marginBottom:20 }}>
        <span style={{ fontSize:'0.8125rem', fontWeight: billing==='monthly' ? 600 : 400, color: billing==='monthly' ? 'var(--text-primary)' : 'var(--text-muted)' }}>Monthly</span>
        <div
          onClick={() => setBilling(b => b==='monthly' ? 'yearly' : 'monthly')}
          style={{ width:44, height:24, borderRadius:12, background: billing==='yearly' ? 'var(--primary)' : '#e2e8f0', border:'1px solid var(--border)', cursor:'pointer', position:'relative', transition:'background 0.25s' }}
          role="switch"
          aria-checked={billing === 'yearly'}
        >
          <div style={{ position:'absolute', top:3, left: billing==='yearly' ? 22 : 3, width:16, height:16, borderRadius:'50%', background:'#fff', transition:'left 0.25s', boxShadow:'var(--shadow-sm)' }} />
        </div>
        <span style={{ fontSize:'0.8125rem', fontWeight: billing==='yearly' ? 600 : 400, color: billing==='yearly' ? 'var(--text-primary)' : 'var(--text-muted)' }}>
          Yearly <span style={{ fontSize:'0.65rem', background:'var(--success-soft)', color:'var(--success)', padding:'2px 6px', borderRadius:4, fontWeight:600, marginLeft:4 }}>Save 20%</span>
        </span>
      </div>

      <div className="plans-grid">
        {PLANS.map((plan, idx) => {
          const isCurrent = plan.id === currentPlan;
          const yearlyPrice = plan.price !== '$0' ? `$${Math.floor(parseInt(plan.price.slice(1)) * 12 * 0.8)}` : '$0';
          const displayPrice = billing === 'yearly' ? yearlyPrice : plan.price;
          return (
            <div
              key={plan.id}
              className={`plan-card ${isCurrent ? 'current' : ''}`}
              style={{ animationDelay: `${idx * 0.06}s` }}
            >
              {plan.badge && (
                <div style={{ position:'absolute', top:-10, left:'50%', transform:'translateX(-50%)', background:'var(--primary)', color:'#fff', fontSize:'0.65rem', fontWeight:600, padding:'3px 10px', borderRadius:'var(--radius-full)', whiteSpace:'nowrap' }}>
                  {plan.badge}
                </div>
              )}
              {isCurrent && (
                <div style={{ position:'absolute', top:12, right:12, background:'var(--success-soft)', color:'var(--success)', fontSize:'0.65rem', fontWeight:600, padding:'2px 8px', borderRadius:'var(--radius-full)', border:'1px solid rgba(5,150,105,0.2)' }}>
                  Current
                </div>
              )}
              <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-primary)', marginBottom:4 }}>{plan.name}</div>
              <div style={{ display:'flex', alignItems:'baseline', gap:4, marginBottom:4 }}>
                <span className="plan-price">{displayPrice}</span>
                <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{billing==='yearly' && plan.price!=='$0' ? '/year' : plan.period}</span>
              </div>
              <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginBottom:14 }}>{plan.credits === 99999 ? 'Unlimited credits' : `${plan.credits} credits/month`}</div>
              <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:16 }}>
                {plan.features.map((f, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:'0.75rem', color:'var(--text-secondary)' }}>
                    <span style={{ color:'var(--success)', flexShrink:0 }}>✓</span>{f}
                  </div>
                ))}
                {plan.unavailable.map((f, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:'0.75rem', color:'var(--text-muted)', opacity:0.7 }}>
                    <span style={{ flexShrink:0 }}>✗</span>{f}
                  </div>
                ))}
              </div>
              <button
                className={isCurrent ? 'settings-btn secondary' : 'settings-btn primary'}
                style={{ width:'100%' }}
                onClick={() => onToast?.(isCurrent ? 'info' : 'success', isCurrent ? 'This is your current plan.' : `Switching to ${plan.name} plan...`)}
              >
                {isCurrent ? 'Current Plan' : `Upgrade to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="settings-card">
        <div style={{ fontSize:'0.875rem', fontWeight:600, marginBottom:14 }}>Frequently Asked Questions</div>
        {[
          { q:'Can I cancel anytime?', a:'Yes! Cancel anytime. Your plan stays active until the end of the billing period.' },
          { q:'What happens when I run out of credits?', a:'You\'ll be notified and can upgrade or wait for the monthly reset.' },
          { q:'Do unused credits roll over?', a:'Credits reset monthly and do not roll over to the next month.' },
          { q:'How do I get a refund?', a:'Contact support within 7 days of purchase for a full refund.' },
        ].map((item, i) => (
          <div key={i} style={{ borderBottom: i < 3 ? '1px solid var(--border)' : 'none', padding:'10px 0' }}>
            <div style={{ fontSize:'0.8125rem', fontWeight:600, color:'var(--text-primary)', marginBottom:4 }}>{item.q}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', lineHeight:1.55 }}>{item.a}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
