'use client'
import { motion } from 'framer-motion'
import { TrendingUp, Users, ImageIcon, Sparkles, ArrowUp, BarChart3 } from 'lucide-react'

/* ─── shared styles ──────────────────────────────────────────────── */
const card: React.CSSProperties = {
  background: 'var(--bg-card)', border: '1px solid var(--border)',
  borderRadius: 12, padding: '12px 14px',
}
const mono: React.CSSProperties = {
  fontFamily: 'monospace', fontSize: 10, letterSpacing: '0.05em',
}
const badge = (bg: string, color: string): React.CSSProperties => ({
  ...mono, fontWeight: 700, padding: '2px 8px', borderRadius: 100,
  background: bg, color,
})

/* ─── 1. TRENDS ──────────────────────────────────────────────────── */
export function TrendsMockup() {
  const trends = [
    { topic: 'Retro Speedrun Challenges', status: 'EMERGING', statusColor: '#10b981', statusBg: 'rgba(16,185,129,0.12)', score: 9.4, platform: '#ff4444', detail: '12 Reddit posts · 2 YouTube videos. Low competition window.' },
    { topic: 'Large-Scale $$ Challenges', status: 'PEAK',     statusColor: '#ff7c7c', statusBg: 'rgba(255,92,92,0.12)',   score: 8.8, platform: '#ff4444', detail: 'MrBeast-style format dominating this week. High engagement.' },
    { topic: 'Minecraft Building Series',  status: 'EMERGING', statusColor: '#10b981', statusBg: 'rgba(16,185,129,0.12)', score: 8.2, platform: '#ff6314', detail: 'Building + renovation content spiking across r/Minecraft.' },
    { topic: 'QSMP Server Events',         status: 'PEAK',     statusColor: '#ff7c7c', statusBg: 'rgba(255,92,92,0.12)',   score: 7.6, platform: '#9146ff', detail: 'Collaborative server streams pulling 3–5× channel averages.' },
  ]

  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: 16, border: '1px solid var(--border)', minHeight: 320 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <TrendingUp size={14} color="var(--accent-bright)" />
          <span style={{ fontWeight: 700, fontSize: 13 }}>Trending Topics</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['3 EMERGING','#10b981'],['2 PEAK','#ff7c7c']].map(([l,c]) => (
            <span key={l} style={{ ...mono, fontWeight: 700, padding: '2px 8px', borderRadius: 100, background: 'var(--bg-card)', color: c as string, border: `1px solid ${c as string}33` }}>{l}</span>
          ))}
        </div>
      </div>

      {/* Trend rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {trends.map((t, i) => (
          <motion.div
            key={t.topic}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            style={{ ...card, padding: '10px 12px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: t.platform, flexShrink: 0 }} />
                <span style={{ fontWeight: 600, fontSize: 12 }}>{t.topic}</span>
              </div>
              <span style={badge(t.statusBg, t.statusColor)}>{t.status}</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 6 }}>{t.detail}</p>
            {/* Score bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ flex: 1, height: 3, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${t.score * 10}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 + 0.2, duration: 0.6, ease: 'easeOut' }}
                  style={{ height: '100%', background: t.statusColor, borderRadius: 99 }}
                />
              </div>
              <span style={{ ...mono, color: t.statusColor, fontWeight: 700 }}>{t.score}/10</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ─── 2. CHANNELS ────────────────────────────────────────────────── */
export function ChannelsMockup() {
  const channels = [
    { name: 'MrBeast',      subs: '473M', avg: '170.6M', growth: '+3%',   growthColor: '#10b981', letter: 'M', color: '#ef4444' },
    { name: 'VEGETTA777',   subs: '34.7M', avg: '276K',  growth: '+8%',   growthColor: '#10b981', letter: 'V', color: '#7B61FF' },
    { name: 'MKBHD',        subs: '19.2M', avg: '4.5M',  growth: '+2%',   growthColor: '#10b981', letter: 'M', color: '#1e40af' },
    { name: 'NoobishPlays', subs: '34K',   avg: '54K',   growth: '+42%',  growthColor: '#10b981', letter: 'N', color: '#059669' },
    { name: 'RetroRunsDaily',subs: '8K',   avg: '23K',   growth: '+128%', growthColor: '#10b981', letter: 'R', color: '#d97706' },
    { name: 'QuackityTwo',  subs: '3.3M',  avg: '282K',  growth: '0%',    growthColor: 'var(--text-muted)', letter: 'Q', color: '#6366f1' },
  ]

  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: 16, border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
        <Users size={14} color="#f59e0b" />
        <span style={{ fontWeight: 700, fontSize: 13 }}>YouTube Channels</span>
        <span style={{ ...mono, marginLeft: 'auto', color: 'var(--text-muted)' }}>6 tracked</span>
      </div>

      <div className="mockup-channels-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {channels.map((ch, i) => (
          <motion.div
            key={ch.name}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.35 }}
            style={{ ...card, padding: '10px 12px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8, background: `${ch.color}22`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 800, color: ch.color, flexShrink: 0,
              }}>{ch.letter}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.name}</div>
                <div style={{ ...mono, color: 'var(--text-muted)' }}>{ch.subs} subs</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: 7, padding: '5px 7px' }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{ch.avg}</div>
                <div style={{ ...mono, color: 'var(--text-muted)' }}>avg views</div>
              </div>
              <div style={{ flex: 1, background: ch.growthColor === '#10b981' ? 'rgba(16,185,129,0.08)' : 'var(--bg-secondary)', borderRadius: 7, padding: '5px 7px', border: ch.growthColor === '#10b981' ? '1px solid rgba(16,185,129,0.2)' : '1px solid transparent' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: ch.growthColor }}>{ch.growth}</div>
                <div style={{ ...mono, color: 'var(--text-muted)' }}>30d growth</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ─── 3. THUMBNAILS ──────────────────────────────────────────────── */
export function ThumbnailsMockup() {
  const thumbs = [
    { score: 9.2, gradient: 'linear-gradient(135deg, #431407, #9a3412)', title: 'Win $10,000 in 24h', tag: 'VIRAL' },
    { score: 8.8, gradient: 'linear-gradient(135deg, #064e3b, #065f46)', title: 'Flip a Coin, Win $30K', tag: 'TOP' },
    { score: 8.4, gradient: 'linear-gradient(135deg, #1e1b4b, #3730a3)', title: '100 Days Challenge', tag: 'TOP' },
    { score: 7.9, gradient: 'linear-gradient(135deg, #4a044e, #7e22ce)', title: 'Speedrun World Record', tag: '' },
    { score: 7.2, gradient: 'linear-gradient(135deg, #172554, #1e40af)', title: 'QSMP Event Day 3', tag: '' },
    { score: 6.5, gradient: 'linear-gradient(135deg, #1c1917, #44403c)', title: 'Vanilla Minecraft Ep.7', tag: '' },
  ]

  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: 16, border: '1px solid var(--border)' }}>
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {[['60','Analyzed','#f0f0ff'],['5.1/10','Avg score','#f59e0b'],['52','With face','#a78bfa']].map(([val, lbl, color]) => (
          <div key={lbl} style={{ flex: 1, ...card, padding: '8px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: color as string }}>{val}</div>
            <div style={{ ...mono, color: 'var(--text-muted)', marginTop: 2 }}>{lbl}</div>
          </div>
        ))}
      </div>

      {/* What works / avoid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <div style={{ ...card, borderColor: 'rgba(16,185,129,0.25)', background: 'rgba(16,185,129,0.06)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#10b981', marginBottom: 5 }}>✓ WHAT WORKS</div>
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.55 }}>High-stakes titles · Strong emotion faces · Numbers &amp; scale</div>
        </div>
        <div style={{ ...card, borderColor: 'rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#ef4444', marginBottom: 5 }}>✗ AVOID</div>
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.55 }}>Vague titles · Low contrast text · Generic imagery</div>
        </div>
      </div>

      {/* Thumbnail grid */}
      <div style={{ ...mono, color: 'var(--text-muted)', marginBottom: 8 }}>TOP PERFORMERS</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
        {thumbs.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.35 }}
            style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', aspectRatio: '16/9' }}
          >
            <div style={{ width: '100%', height: '100%', background: t.gradient, display: 'flex', alignItems: 'flex-end', padding: '5px 6px' }}>
              <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.85)', fontWeight: 500, lineHeight: 1.3 }}>{t.title}</span>
            </div>
            <div style={{ position: 'absolute', top: 5, right: 5, background: 'rgba(0,0,0,0.8)', color: t.score >= 8 ? '#10b981' : '#f59e0b', fontSize: 9, fontWeight: 800, padding: '1px 5px', borderRadius: 4 }}>
              {t.score}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ─── 4. DASHBOARD / AI DIGEST ───────────────────────────────────── */
export function DigestMockup() {
  const kpis = [
    { val: '11', label: 'Channels',      color: '#f59e0b', Icon: Users },
    { val: '5',  label: 'Active Trends', color: '#10b981', Icon: TrendingUp },
    { val: '62', label: 'Thumbnails',    color: '#9146ff', Icon: ImageIcon },
    { val: '3',  label: 'Alerts',        color: '#ff5c5c', Icon: BarChart3 },
  ]

  const digestItems = [
    { emoji: '🔥', topic: '"Retro speedruns" resurgence', badge: 'EMERGING', badgeColor: '#10b981', badgeBg: 'rgba(16,185,129,0.12)', detail: '12 Reddit posts · only 2 YouTube videos. Low competition window open now.' },
    { emoji: '📈', topic: 'GamerzPro broke channel record', badge: '6.8× AVG', badgeColor: '#ff7c7c', badgeBg: 'rgba(255,92,92,0.12)', detail: '"100 Hours" hit 312K views vs 46K channel avg. Hook: time-constraint challenge.' },
    { emoji: '⚡', topic: 'Twitch → YouTube pipeline', badge: 'RISING', badgeColor: '#f59e0b', badgeBg: 'rgba(245,158,11,0.12)', detail: '3 streamers posted best-of compilations — all 2× their channel average.' },
  ]

  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: 16, border: '1px solid var(--border)' }}>
      {/* KPI row */}
      <div className="mockup-kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7, marginBottom: 12 }}>
        {kpis.map(({ val, label, color, Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.35 }}
            style={{ ...card, padding: '8px 10px', textAlign: 'center' }}
          >
            <Icon size={12} color={color} style={{ marginBottom: 3 }} />
            <div style={{ fontSize: 16, fontWeight: 800, color, letterSpacing: '-0.5px' }}>{val}</div>
            <div style={{ ...mono, color: 'var(--text-muted)', fontSize: 9 }}>{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Digest header */}
      <div className="mockup-digest-header" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Sparkles size={12} color="#a78bfa" />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa' }}>AI Digest — Gaming Trends</span>
        <span style={{ ...mono, marginLeft: 'auto', color: 'var(--text-muted)' }}>Today 8:00 AM</span>
      </div>

      {/* Digest items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {digestItems.map((item, i) => (
          <motion.div
            key={item.topic}
            initial={{ opacity: 0, x: 10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 + 0.2, duration: 0.4 }}
            style={{ ...card, padding: '10px 12px' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{item.emoji} {item.topic}</span>
              <span style={badge(item.badgeBg, item.badgeColor)}>{item.badge}</span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.detail}</p>
          </motion.div>
        ))}
      </div>

      {/* Bottom hint */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 10 }}>
        <ArrowUp size={11} color="#10b981" />
        <span style={{ ...mono, color: '#10b981' }}>Auto-generated daily · Pro plan</span>
      </div>
    </div>
  )
}
