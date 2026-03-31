'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ImageIcon, Loader2 } from 'lucide-react'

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

interface Props {
  onInsights?: (insights: Insights, count: number) => void
}

export default function AnalyzeThumbnailsButton({ onInsights }: Props) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const router = useRouter()

  async function handleAnalyze() {
    setLoading(true)
    setResult(null)
    setIsError(false)

    try {
      const res = await fetch('/api/thumbnails/analyze', { method: 'POST' })
      const data = await res.json()

      if (data.success) {
        setResult(`${data.thumbnails_analyzed} thumbnails analyzed`)
        onInsights?.(data.insights, data.thumbnails_analyzed)
        router.refresh()
      } else {
        setResult(data.error || 'Analysis failed')
        setIsError(true)
      }
    } catch {
      setResult('Something went wrong')
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <button
        onClick={handleAnalyze}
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
          : <><ImageIcon size={14} /> Analyze Thumbnails</>
        }
      </button>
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
