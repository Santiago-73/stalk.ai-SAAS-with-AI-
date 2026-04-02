'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, XCircle, Lightbulb, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import AnalyzeThumbnailsButton from './AnalyzeThumbnailsButton'

// Renders **bold** markdown inline + dims "(e.g., ...)" examples
function RichText({ text }: { text: string }) {
  // Split text into: main part and optional example "(e.g., ...)"
  const egIdx = text.indexOf(' (e.g.,')
  const main = egIdx !== -1 ? text.slice(0, egIdx) : text
  const example = egIdx !== -1 ? text.slice(egIdx) : ''

  function parseBold(str: string): React.ReactNode[] {
    const parts = str.split(/\*\*(.+?)\*\*/)
    return parts.map((p, i) =>
      i % 2 === 1 ? <strong key={i} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{p}</strong> : p
    )
  }

  return (
    <span>
      {parseBold(main)}
      {example && <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{example}</span>}
    </span>
  )
}

interface Insights {
  what_works: string[]
  what_to_avoid: string[]
  tips: string[]
  patterns: {
    top_performers?: {
      title_style?: string
      common_topics?: string[]
      emotional_tone?: string[]
    }
  }
}

interface StoredData {
  insights: Insights
  analyzed_at: string
  count: number
}

const STORAGE_KEY = 'stalkai_thumbnail_insights'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function ThumbnailInsights() {
  const [stored, setStored] = useState<StoredData | null>(null)
  const [expanded, setExpanded] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setStored(JSON.parse(raw))
    } catch { /* ignore */ }
    setMounted(true)
  }, [])

  function handleInsights(ins: Insights, count: number) {
    const data: StoredData = { insights: ins, analyzed_at: new Date().toISOString(), count }
    setStored(data)
    setExpanded(true)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch { /* ignore */ }
  }

  const insights = stored?.insights ?? null

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: insights ? 16 : 0, flexWrap: 'wrap' }}>
        <AnalyzeThumbnailsButton onInsights={handleInsights} />

        {mounted && insights && (
          <>
            {stored?.analyzed_at && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Last analyzed: {formatDate(stored.analyzed_at)}
                {stored.count > 0 && ` · ${stored.count} thumbnails`}
              </span>
            )}
            <button
              onClick={() => setExpanded(v => !v)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12,
              }}
            >
              {expanded ? <><ChevronUp size={14} /> Hide</> : <><ChevronDown size={14} /> Show insights</>}
            </button>
          </>
        )}
      </div>

      {/* Insights grid */}
      {mounted && insights && expanded && (
        <div className="thumbnails-insights-grid">
          {/* What works */}
          {insights.what_works?.length > 0 && (
            <div style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '16px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#10b981', fontWeight: 700, fontSize: 13 }}>
                <CheckCircle2 size={16} /> What works
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {insights.what_works.slice(0, 4).map((item, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', gap: 8, lineHeight: 1.5 }}>
                    <span style={{ color: '#10b981', flexShrink: 0, marginTop: 2 }}>✓</span>
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* What to avoid */}
          {insights.what_to_avoid?.length > 0 && (
            <div style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '16px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#f87171', fontWeight: 700, fontSize: 13 }}>
                <XCircle size={16} /> What to avoid
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {insights.what_to_avoid.slice(0, 4).map((item, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', gap: 8, lineHeight: 1.5 }}>
                    <span style={{ color: '#f87171', flexShrink: 0, marginTop: 2 }}>✕</span>
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tips */}
          {insights.tips?.length > 0 && (
            <div style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '16px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: '#f59e0b', fontWeight: 700, fontSize: 13 }}>
                <Lightbulb size={16} /> Actionable tips
              </div>
              <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {insights.tips.slice(0, 5).map((item, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', gap: 10, lineHeight: 1.5 }}>
                    <span style={{
                      color: '#f59e0b', flexShrink: 0, fontWeight: 700, fontSize: 12,
                      background: 'rgba(245,158,11,0.12)', borderRadius: 6,
                      width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1,
                    }}>{i + 1}</span>
                    <RichText text={item} />
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Top performer patterns */}
          {insights.patterns?.top_performers && (
            <div style={{
              background: 'var(--bg-secondary)', border: '1px solid rgba(124,58,237,0.3)',
              borderRadius: 12, padding: '16px 20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: 'var(--accent-bright)', fontWeight: 700, fontSize: 13 }}>
                <Sparkles size={16} /> Top performer patterns
              </div>
              {insights.patterns.top_performers.title_style && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10, lineHeight: 1.5 }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Title style: </span>
                  <RichText text={insights.patterns.top_performers.title_style} />
                </p>
              )}
              {insights.patterns.top_performers.common_topics?.length ? (
                <div style={{ marginBottom: 10 }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Topics</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {insights.patterns.top_performers.common_topics.map((t, i) => (
                      <span key={i} style={{
                        fontSize: 11, padding: '3px 10px', borderRadius: 100,
                        background: 'rgba(124,58,237,0.15)', color: 'var(--accent-bright)',
                        border: '1px solid rgba(124,58,237,0.25)',
                      }}>{t}</span>
                    ))}
                  </div>
                </div>
              ) : null}
              {insights.patterns.top_performers.emotional_tone?.length ? (
                <div>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tone</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {insights.patterns.top_performers.emotional_tone.map((t, i) => (
                      <span key={i} style={{
                        fontSize: 11, padding: '3px 10px', borderRadius: 100,
                        background: 'rgba(16,185,129,0.1)', color: '#10b981',
                        border: '1px solid rgba(16,185,129,0.2)',
                      }}>{t}</span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
