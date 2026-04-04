'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2 } from 'lucide-react'

export default function DeleteChannelButton({ channelId, channelName }: { channelId: string; channelName: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/my-channel/${channelId}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Delete failed')
      }
      router.refresh()
    } catch (e: any) {
      alert(`Error: ${e.message}`)
      setDeleting(false)
      setConfirming(false)
    }
  }

  if (confirming) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Remove?</span>
        <button
          onClick={handleDelete}
          disabled={deleting}
          style={{
            padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
            color: '#f87171', cursor: 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', gap: 5,
          }}
        >
          {deleting ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : null}
          Yes
        </button>
        <button
          onClick={() => setConfirming(false)}
          style={{
            padding: '5px 10px', borderRadius: 8, fontSize: 12,
            background: 'transparent', border: '1px solid var(--border)',
            color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          Cancel
        </button>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      title={`Remove ${channelName}`}
      style={{
        padding: '7px 10px', borderRadius: 8, background: 'transparent',
        border: '1px solid var(--border)', color: 'var(--text-muted)',
        cursor: 'pointer', display: 'flex', alignItems: 'center',
        transition: 'all 0.15s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)'
        e.currentTarget.style.color = '#f87171'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.color = 'var(--text-muted)'
      }}
    >
      <Trash2 size={13} />
    </button>
  )
}
