'use client'

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Props {
  channelId: string
  channelUrl: string
  subjectId: string
  platform: string
}

export default function SyncChannelButton({ channelId, channelUrl, subjectId, platform }: Props) {
  const [syncing, setSyncing] = useState(false)
  const router = useRouter()

  async function handleSync() {
    if (!channelUrl || syncing) return
    setSyncing(true)
    try {
      const endpoint = platform === 'twitch' ? '/api/twitch/sync' : '/api/youtube/sync'
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: channelUrl, subject_id: subjectId }),
      })
      router.refresh()
    } finally {
      setSyncing(false)
    }
  }

  return (
    <button
      onClick={handleSync}
      disabled={syncing || !channelUrl}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
        background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
        color: 'var(--accent-bright)', cursor: syncing ? 'not-allowed' : 'pointer',
        opacity: syncing ? 0.7 : 1, fontFamily: 'inherit',
        transition: 'all 0.15s',
      }}
    >
      <RefreshCw size={14} style={{ animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
      {syncing ? 'Syncing…' : 'Sync Now'}
    </button>
  )
}
