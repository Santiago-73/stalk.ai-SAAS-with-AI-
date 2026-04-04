'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Loader2, Check, ArrowRight } from 'lucide-react'

interface SearchResult {
  id: string
  name: string
  avatar_url: string | null
  subscribers: string
}

function formatSubs(s: string) {
  const n = parseInt(s.replace(/\D/g, ''), 10)
  if (isNaN(n)) return s
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M subs`
  if (n >= 1_000) return `${Math.floor(n / 1_000)}K subs`
  return `${n} subs`
}

export default function MyChannelSetupPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [connecting, setConnecting] = useState<string | null>(null)
  const [connected, setConnected] = useState<string | null>(null)
  const [connectError, setConnectError] = useState<string | null>(null)

  async function handleSearch() {
    if (!query.trim()) return
    setSearching(true)
    setSearchError(null)
    setResults([])
    try {
      const res = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}&max=5`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Search failed')
      setResults(data.results ?? [])
    } catch (e: any) {
      setSearchError(e.message)
    } finally {
      setSearching(false)
    }
  }

  async function handleConnect(channel: SearchResult) {
    setConnecting(channel.id)
    try {
      const res = await fetch('/api/my-channel/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: channel.id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Sync failed')
      setConnected(channel.id)
      // Small delay so user sees the checkmark, then redirect
      setTimeout(() => router.push('/dashboard/my-channel'), 1200)
    } catch (e: any) {
      setConnectError(e.message)
      setConnecting(null)
    }
  }

  return (
    <div style={{
      maxWidth: 560, margin: '0 auto', padding: '48px 24px',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(232,121,249,0.15))',
          border: '1px solid rgba(124,58,237,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontSize: 24 }}>📺</span>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
          Connect your YouTube channel
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Link your channel to compare your performance against your niche and get personalized recommendations.
        </p>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="input"
            value={query}
            onChange={e => { setQuery(e.target.value); if (!e.target.value) setResults([]) }}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search your channel name..."
            style={{ flex: 1 }}
            autoFocus
          />
          <button
            className="btn-primary"
            onClick={handleSearch}
            disabled={searching || !query.trim()}
            style={{ padding: '0 20px', opacity: searching || !query.trim() ? 0.7 : 1, flexShrink: 0 }}
          >
            {searching
              ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
              : <Search size={15} />
            }
          </button>
        </div>
      </div>

      {/* Error */}
      {searchError && (
        <div style={{
          padding: '10px 14px', borderRadius: 10, marginBottom: 16,
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          color: '#fca5a5', fontSize: 13,
        }}>
          {searchError}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          {results.map(ch => {
            const isConnecting = connecting === ch.id
            const isConnected = connected === ch.id
            return (
              <div key={ch.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', borderRadius: 12,
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                transition: 'border-color 0.15s',
                ...(isConnected ? { borderColor: 'rgba(16,185,129,0.4)' } : {}),
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                  background: ch.avatar_url ? `url(${ch.avatar_url}) center/cover` : 'rgba(124,58,237,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent-bright)', fontWeight: 800, fontSize: 18,
                }}>
                  {!ch.avatar_url && ch.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ch.name}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatSubs(ch.subscribers)}
                  </div>
                </div>
                <button
                  className={isConnected ? 'btn-secondary' : 'btn-primary'}
                  onClick={() => !isConnected && !isConnecting && handleConnect(ch)}
                  disabled={isConnecting || !!connected}
                  style={{ padding: '7px 16px', fontSize: 13, flexShrink: 0, gap: 6 }}
                >
                  {isConnecting ? (
                    <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Connecting...</>
                  ) : isConnected ? (
                    <><Check size={13} /> Connected</>
                  ) : (
                    <>Connect <ArrowRight size={13} /></>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Connect error */}
      {connectError && (
        <div style={{
          padding: '10px 14px', borderRadius: 10, marginBottom: 16,
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          color: '#fca5a5', fontSize: 13,
        }}>
          {connectError}
        </div>
      )}

      {/* Skip */}
      <div style={{ textAlign: 'center' }}>
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            background: 'none', border: 'none', color: 'var(--text-muted)',
            fontSize: 13, cursor: 'pointer', padding: '8px 16px',
          }}
        >
          Skip for now
        </button>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
