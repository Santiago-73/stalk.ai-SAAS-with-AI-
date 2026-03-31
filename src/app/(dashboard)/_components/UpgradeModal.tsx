'use client'

import { X, Zap, Check } from 'lucide-react'

interface Props {
  onClose: () => void
  reason?: 'niche_limit' | 'video_limit'
}

export default function UpgradeModal({ onClose, reason = 'niche_limit' }: Props) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
          borderRadius: 20, padding: 32, width: '100%', maxWidth: 420, position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 16, right: 16, background: 'none', border: 'none',
            cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6,
          }}
        >
          <X size={18} />
        </button>

        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(124,58,237,0.25), rgba(232,121,249,0.1))',
          border: '1px solid rgba(124,58,237,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
        }}>
          <Zap size={22} color="#e879f9" />
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Upgrade to Pro</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.6 }}>
          {reason === 'niche_limit'
            ? 'Free plan is limited to 1 niche. Upgrade to track multiple niches at once.'
            : 'Free plan shows up to 5 videos per niche. Upgrade to see the full history.'}
        </p>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            Free plan
          </div>
          {['1 niche', '5 videos per niche', 'Manual digest only'].map(item => (
            <div key={item} style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--border-bright)' }}>·</span> {item}
            </div>
          ))}
        </div>

        <div style={{
          marginBottom: 28, padding: '16px 20px', borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(232,121,249,0.04))',
          border: '1px solid rgba(124,58,237,0.2)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--accent-bright)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            Pro — $9/mo
          </div>
          {['Unlimited niches', 'Full video history', 'Daily email digest', 'Twitch + Reddit tracking', 'Unlimited generations'].map(item => (
            <div key={item} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Check size={13} color="#10b981" style={{ flexShrink: 0 }} /> {item}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <a
            href="/#pricing"
            style={{
              display: 'block', textAlign: 'center', padding: '12px 20px', borderRadius: 10,
              background: 'linear-gradient(135deg, #7c3aed, #e879f9)',
              color: 'white', fontWeight: 700, fontSize: 15, textDecoration: 'none',
            }}
          >
            Upgrade to Pro →
          </a>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: '10px',
              color: 'var(--text-muted)', fontSize: 13, fontFamily: 'inherit',
            }}
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  )
}
