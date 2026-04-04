'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  nicheId: string
  nicheName: string
}

export default function DeleteNicheButton({ nicheId, nicheName }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('subjects').delete().eq('id', nicheId)
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Delete niche"
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '9px 14px', borderRadius: 10, border: '1px solid var(--border)',
          background: 'transparent', color: 'var(--text-muted)',
          cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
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
        <Trash2 size={14} />
      </button>

      {open && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 1000,
          }}
          onClick={() => !deleting && setOpen(false)}
        >
          <div
            className="card"
            onClick={e => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 420, padding: 28, borderRadius: 16, border: '1px solid rgba(239,68,68,0.3)' }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete niche?</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 6, lineHeight: 1.6 }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>"{nicheName}"</strong>?
            </p>
            <p style={{ fontSize: 13, color: '#f87171', marginBottom: 24 }}>
              This will permanently delete the niche and all its channels, trends and digests.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn-secondary"
                onClick={() => setOpen(false)}
                disabled={deleting}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  flex: 1, padding: '10px 16px', borderRadius: 10, border: 'none',
                  background: 'rgba(239,68,68,0.15)', color: '#f87171',
                  fontWeight: 700, fontSize: 14, cursor: deleting ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  fontFamily: 'inherit', opacity: deleting ? 0.7 : 1,
                }}
              >
                {deleting
                  ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Deleting...</>
                  : <><Trash2 size={14} /> Delete</>
                }
              </button>
            </div>
          </div>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </>
  )
}
