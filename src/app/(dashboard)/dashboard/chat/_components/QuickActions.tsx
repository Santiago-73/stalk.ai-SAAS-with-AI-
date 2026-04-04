'use client'

const QUICK_ACTIONS = [
  { emoji: '🎯', label: '¿Próximo vídeo?', prompt: '¿Sobre qué debería hacer mi próximo vídeo? Dame 3 ideas basadas en los trends actuales y el rendimiento de mi canal.' },
  { emoji: '📊', label: 'Mi canal vs nicho', prompt: '¿Cómo está rindiendo mi canal comparado con la media del nicho? ¿En qué estoy por encima y en qué por debajo?' },
  { emoji: '🖼', label: 'Tips de thumbnail', prompt: '¿Qué estilo de thumbnails funciona mejor en mi nicho ahora mismo? Dame tips específicos.' },
  { emoji: '🔥', label: 'Trends del día', prompt: '¿Cuáles son los trends más fuertes de mi nicho ahora mismo? ¿Cuáles son oportunidades y cuáles ya están saturados?' },
]

export default function QuickActions({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div style={{
      display: 'flex', gap: 8, padding: '8px 16px 0',
      overflowX: 'auto', scrollbarWidth: 'none',
    }}>
      {QUICK_ACTIONS.map(action => (
        <button
          key={action.label}
          onClick={() => onSelect(action.prompt)}
          style={{
            flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 99,
            background: 'var(--bg-secondary)', border: '1px solid var(--border)',
            color: 'var(--text-muted)', fontSize: 12, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
            transition: 'border-color 0.15s, color 0.15s',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.borderColor = 'rgba(124,58,237,0.4)'
            el.style.color = 'var(--text-primary)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLButtonElement
            el.style.borderColor = 'var(--border)'
            el.style.color = 'var(--text-muted)'
          }}
        >
          <span>{action.emoji}</span>
          <span>{action.label}</span>
        </button>
      ))}
    </div>
  )
}
