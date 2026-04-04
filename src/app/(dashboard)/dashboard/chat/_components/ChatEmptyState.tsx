'use client'

const SUGGESTIONS = [
  { emoji: '🎯', title: '¿Sobre qué grabo?', prompt: '¿Sobre qué debería hacer mi próximo vídeo? Dame 3 ideas concretas basadas en los trends actuales y mi canal.' },
  { emoji: '📊', title: '¿Cómo voy?', prompt: '¿Cómo está rindiendo mi canal comparado con la competencia? Dame un análisis honesto.' },
  { emoji: '🖼', title: 'Mejora mis thumbnails', prompt: '¿Qué thumbnails funcionan mejor en mi nicho ahora mismo? ¿Cómo puedo mejorar los míos?' },
  { emoji: '⚡', title: '¿Qué está trending?', prompt: 'Dame un resumen rápido de los trends más fuertes ahora mismo en mi nicho.' },
]

export default function ChatEmptyState({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', textAlign: 'center', padding: '40px 24px',
    }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🤖</div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
        Tu asistente de nicho
      </h3>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 32, maxWidth: 380 }}>
        Tengo acceso a tus trends, canales, thumbnails y tu canal.
        Pregúntame cualquier cosa sobre tu nicho.
      </p>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 10, maxWidth: 420, width: '100%',
      }}>
        {SUGGESTIONS.map(item => (
          <button
            key={item.title}
            onClick={() => onSelect(item.prompt)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
              gap: 6, padding: '14px 16px', borderRadius: 12, textAlign: 'left',
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              color: 'var(--text-primary)', cursor: 'pointer', fontFamily: 'inherit',
              transition: 'border-color 0.15s, background 0.15s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(124,58,237,0.4)'
              ;(e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.06)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
              ;(e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-secondary)'
            }}
          >
            <span style={{ fontSize: 22 }}>{item.emoji}</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
