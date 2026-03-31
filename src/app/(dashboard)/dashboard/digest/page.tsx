'use client'

import { useState } from 'react'
import { MessageSquare, Loader2, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function DigestPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), feature: 'ai_digest', user_id: user?.id }),
      })

      if (res.ok) {
        setDone(true)
      } else {
        const data = await res.json()
        setError(data.error ?? 'Something went wrong')
      }
    } catch {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '60vh', padding: '40px 20px',
    }}>
      <div style={{
        maxWidth: 520, width: '100%', textAlign: 'center',
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 24, padding: '48px 40px',
      }}>
        {/* Icon */}
        <div style={{
          width: 72, height: 72, borderRadius: 20, margin: '0 auto 28px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(232,121,249,0.08))',
          border: '1px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <MessageSquare size={32} color="var(--accent-bright)" />
        </div>

        <div className="mono" style={{
          fontSize: 10, letterSpacing: '0.12em', fontWeight: 700, color: 'var(--accent-bright)',
          textTransform: 'uppercase', marginBottom: 14,
        }}>
          Coming soon
        </div>

        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16, letterSpacing: '-0.5px' }}>
          AI Digest
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, marginBottom: 36, maxWidth: 380, margin: '0 auto 36px' }}>
          We&apos;re building an AI assistant that will analyze your niches, answer your questions,
          and send you a personalized morning digest every day.
        </p>

        {!done ? (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: 10, maxWidth: 380, margin: '0 auto' }}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="input"
                style={{ flex: 1 }}
              />
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="btn-primary"
                style={{ padding: '10px 20px', whiteSpace: 'nowrap', opacity: loading || !email.trim() ? 0.7 : 1 }}
              >
                {loading ? <Loader2 size={16} className="spin" /> : 'Notify me'}
              </button>
            </div>
            {error && (
              <p style={{ color: '#f87171', fontSize: 13, marginTop: 10 }}>{error}</p>
            )}
          </form>
        ) : (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            color: '#10b981', fontWeight: 600, fontSize: 15,
          }}>
            <CheckCircle size={20} /> You&apos;re on the list! We&apos;ll notify you when it&apos;s ready.
          </div>
        )}

        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>
          No spam. Just a ping when AI Digest launches.
        </p>
      </div>
    </div>
  )
}
