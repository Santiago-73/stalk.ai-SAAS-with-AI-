'use client'

import { Trash2 } from 'lucide-react'

interface Session {
  id: string
  title: string | null
  created_at: string
  updated_at: string
}

interface Props {
  sessions: Session[]
  activeSessionId: string | null
  onSelect: (sessionId: string) => void
  onNew: () => void
  onDelete: (sessionId: string) => void
}

function timeLabel(dateStr: string) {
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function SessionsList({ sessions, activeSessionId, onSelect, onNew, onDelete }: Props) {
  return (
    <div style={{
      width: 220, flexShrink: 0,
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      background: 'var(--bg-secondary)',
      overflowY: 'auto',
    }}>
      {/* New chat button */}
      <div style={{ padding: '14px 12px 10px', borderBottom: '1px solid var(--border)' }}>
        <button
          onClick={onNew}
          style={{
            width: '100%', padding: '9px 12px', borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(232,121,249,0.1))',
            border: '1px solid rgba(124,58,237,0.3)',
            color: 'var(--accent-bright)', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(124,58,237,0.25)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(232,121,249,0.1))')}
        >
          + New Chat
        </button>
      </div>

      {/* Sessions list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>
        {sessions.length === 0 && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '20px 8px' }}>
            No conversations yet
          </p>
        )}
        {sessions.map(s => {
          const isActive = s.id === activeSessionId
          return (
            <div
              key={s.id}
              onClick={() => onSelect(s.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '9px 10px', borderRadius: 8, cursor: 'pointer', marginBottom: 2,
                background: isActive ? 'rgba(124,58,237,0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(124,58,237,0.25)' : '1px solid transparent',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.04)' }}
              onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 12, fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {s.title || 'New conversation'}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                  {timeLabel(s.updated_at)}
                </div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); onDelete(s.id) }}
                style={{
                  flexShrink: 0, background: 'none', border: 'none',
                  cursor: 'pointer', padding: 4, borderRadius: 6,
                  color: 'var(--text-muted)', opacity: 0,
                  transition: 'opacity 0.15s',
                }}
                className="session-delete-btn"
              >
                <Trash2 size={13} />
              </button>
            </div>
          )
        })}
      </div>

      <style>{`
        div:hover .session-delete-btn { opacity: 1 !important; }
      `}</style>
    </div>
  )
}
