'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw, Loader2 } from 'lucide-react'

interface Props {
  subjectId: string | null
  lastTrendAt?: string | null
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export default function DetectTrendsButton({ subjectId, lastTrendAt }: Props) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const router = useRouter()

  async function handleDetect() {
    setLoading(true)
    setResult(null)
    setIsError(false)

    try {
      if (subjectId) {
        const res = await fetch('/api/trends/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject_id: subjectId }),
        })
        const data = await res.json()
        if (data.success) {
          setResult(`${data.trends_detected} trends from ${data.videos_analyzed} videos`)
        } else {
          setResult(data.error || 'Failed to detect trends')
          setIsError(true)
        }
      } else {
        const res = await fetch('/api/trends/detect-all', { method: 'POST' })
        const data = await res.json()
        if (data.success) {
          setResult(`${data.subjects_processed} subjects · ${data.total_trends} trends found`)
        } else {
          setResult(data.error || 'Failed to detect trends')
          setIsError(true)
        }
      }
      router.refresh()
    } catch {
      setResult('Something went wrong')
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <button
          onClick={handleDetect}
          disabled={loading}
          className="btn-secondary"
          style={{
            padding: '8px 16px', fontSize: 13,
            opacity: loading ? 0.7 : 1,
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          {loading
            ? <><Loader2 size={14} className="spin" /> Analyzing...</>
            : <><RefreshCw size={14} /> Refresh Trends</>
          }
        </button>
        {lastTrendAt && !result && (
          <span style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>
            Last scan: {timeAgo(lastTrendAt)}
          </span>
        )}
      </div>
      {result && (
        <span style={{
          fontSize: 12,
          color: isError ? '#f87171' : '#10b981',
          fontWeight: 500,
        }}>
          {result}
        </span>
      )}
    </div>
  )
}
