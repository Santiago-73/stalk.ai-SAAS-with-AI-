'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw, Loader2 } from 'lucide-react'

interface Props {
  lastSyncedAt: string | null
}

export default function SyncMyChannelButton({ lastSyncedAt }: Props) {
  const router = useRouter()
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if rate limited (< 30 min since last sync)
  const minutesSince = lastSyncedAt
    ? (Date.now() - new Date(lastSyncedAt).getTime()) / 60000
    : Infinity
  const rateLimited = minutesSince < 30

  async function handleSync() {
    if (syncing || rateLimited) return
    setSyncing(true)
    setError(null)
    try {
      // Re-sync with existing channel (server reads platform_channel_id from DB)
      const res = await fetch('/api/my-channel/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: '__resync__' }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Sync failed')
      }
      router.refresh()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      <button
        onClick={handleSync}
        disabled={syncing || rateLimited}
        className="btn-secondary"
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '8px 16px', fontSize: 13, opacity: rateLimited ? 0.5 : 1,
          cursor: rateLimited ? 'not-allowed' : 'pointer',
        }}
        title={rateLimited ? `Available in ${Math.ceil(30 - minutesSince)}m` : 'Sync channel stats'}
      >
        {syncing
          ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
          : <RefreshCw size={14} />
        }
        {syncing ? 'Syncing...' : 'Sync now'}
      </button>
      {rateLimited && (
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          Next sync in {Math.ceil(30 - minutesSince)}m
        </span>
      )}
      {error && (
        <span style={{ fontSize: 11, color: '#f87171' }}>{error}</span>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
