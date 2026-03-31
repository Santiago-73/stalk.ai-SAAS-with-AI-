'use client'

import { useState } from 'react'
import { Bell, Mail, Lock } from 'lucide-react'
import Link from 'next/link'

interface Props {
  emailDigestEnabled: boolean
  trendAlertsEnabled: boolean
  isPro: boolean
}

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
        background: checked && !disabled ? '#7c3aed' : 'var(--bg-secondary)',
        position: 'relative', transition: 'background 0.2s', flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
        outline: 'none',
      }}
    >
      <span style={{
        display: 'block', width: 18, height: 18, borderRadius: '50%',
        background: 'white', position: 'absolute', top: 3,
        left: checked && !disabled ? 23 : 3,
        transition: 'left 0.2s',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }} />
    </button>
  )
}

export default function EmailPreferencesForm({ emailDigestEnabled, trendAlertsEnabled, isPro }: Props) {
  const [digest, setDigest] = useState(emailDigestEnabled)
  const [alerts, setAlerts] = useState(trendAlertsEnabled)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function save(digestVal: boolean, alertsVal: boolean) {
    setSaving(true)
    setSaved(false)
    try {
      await fetch('/api/settings/email-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email_digest_enabled: digestVal, trend_alerts_enabled: alertsVal }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  function handleDigest(v: boolean) {
    setDigest(v)
    save(v, alerts)
  }

  function handleAlerts(v: boolean) {
    setAlerts(v)
    save(digest, v)
  }

  return (
    <div className="card" style={{ padding: 28, marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <Mail size={18} color="var(--accent-bright)" />
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>Email notifications</h2>
        {!isPro && (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20,
            background: 'rgba(124,58,237,0.15)', color: 'var(--accent-bright)',
            textTransform: 'uppercase', letterSpacing: 0.8,
          }}>Pro / Ultra</span>
        )}
      </div>

      {!isPro ? (
        <div style={{ padding: '14px 16px', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Lock size={14} color="var(--text-muted)" />
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Email notifications are available on Pro and Ultra plans.{' '}
            <Link href="/#pricing" style={{ color: 'var(--accent-bright)', fontWeight: 600, textDecoration: 'none' }}>Upgrade</Link>
          </span>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 0 }}>
          {/* Weekly digest */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>Weekly digest</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Summary of trends and top videos every Monday morning</div>
            </div>
            <Toggle checked={digest} onChange={handleDigest} disabled={saving} />
          </div>

          {/* Trend alerts */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Bell size={13} color="var(--text-muted)" />
                <span style={{ fontWeight: 600, fontSize: 14 }}>Trend alerts</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Get notified when a high-score trend is detected in any of your niches</div>
            </div>
            <Toggle checked={alerts} onChange={handleAlerts} disabled={saving} />
          </div>

          {saved && (
            <div style={{ fontSize: 12, color: '#10b981', paddingTop: 4 }}>✓ Saved</div>
          )}
        </div>
      )}
    </div>
  )
}
