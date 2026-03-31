'use client'
import { useState } from 'react'
import { X, Play } from 'lucide-react'

const DEMO_VIDEO_URL = '' // set to YouTube embed URL when ready, e.g. 'https://www.youtube.com/embed/VIDEO_ID'

export default function DemoModal() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn-secondary"
        style={{
          fontSize: 16, padding: '15px 28px',
          display: 'inline-flex', alignItems: 'center', gap: 8,
        }}
      >
        <Play size={15} color="#9d5cf6" /> Watch demo
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(6px)',
            padding: '0 20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative', width: '100%', maxWidth: 860,
              aspectRatio: '16/9',
              background: 'var(--bg-card)', borderRadius: 20,
              border: '1px solid var(--border)', overflow: 'hidden',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {DEMO_VIDEO_URL ? (
              <iframe
                src={DEMO_VIDEO_URL}
                style={{ width: '100%', height: '100%', border: 'none' }}
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                }}>
                  <Play size={24} color="#a78bfa" style={{ marginLeft: 3 }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
                  Demo coming soon
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  We're recording a full product walkthrough
                </div>
              </div>
            )}
            <button
              onClick={() => setIsOpen(false)}
              style={{
                position: 'absolute', top: 12, right: 12,
                width: 30, height: 30, borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            >
              <X size={14} color="white" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
