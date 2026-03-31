'use client'

const phrases1 = [
  '🔥 "Spotted a trend 11 days before it peaked"',
  '📈 "2.3x avg views after switching thumbnail style"',
  '🎯 "Found a topic with 0 YouTube competition"',
  '⚡ "Channel went from 8K to 34K in 6 weeks"',
  '🔍 "Detected speedrun resurgence before anyone covered it"',
  '💡 "3 viral formats identified in the first week"',
]

const phrases2 = [
  '📊 "Competitor analysis saved 4 hours per week"',
  '🚀 "First video on the trend got 180K views"',
  '🎮 "Gaming niche gap found — 0 videos, 12K Reddit posts"',
  '✅ "Weekly digest replaced my manual research entirely"',
  '🔔 "Got alerted the moment a rival channel broke out"',
  '🎨 "Thumbnail score went from 4.2 to 8.7 after changes"',
]

function Pill({ text, purple }: { text: string; purple?: boolean }) {
  return (
    <div style={{
      flexShrink: 0,
      padding: '8px 18px',
      borderRadius: 100,
      border: `1px solid ${purple ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.08)'}`,
      background: purple ? 'rgba(124,58,237,0.07)' : 'rgba(255,255,255,0.03)',
      fontSize: 13,
      color: 'var(--text-secondary)',
      whiteSpace: 'nowrap',
      backdropFilter: 'blur(4px)',
    }}>
      {text}
    </div>
  )
}

export default function MarqueeSection() {
  return (
    <section style={{ padding: '56px 0', overflow: 'hidden', position: 'relative' }}>
      {/* Fade edges */}
      <div style={{
        position: 'absolute', inset: '0 auto 0 0', width: 120,
        background: 'linear-gradient(to right, var(--bg-primary), transparent)',
        zIndex: 10, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', inset: '0 0 0 auto', width: 120,
        background: 'linear-gradient(to left, var(--bg-primary), transparent)',
        zIndex: 10, pointerEvents: 'none',
      }} />

      {/* Row 1 — left */}
      <div className="marquee-left" style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {[...phrases1, ...phrases1].map((p, i) => <Pill key={i} text={p} />)}
      </div>

      {/* Row 2 — right */}
      <div className="marquee-right" style={{ display: 'flex', gap: 12 }}>
        {[...phrases2, ...phrases2].map((p, i) => <Pill key={i} text={p} purple />)}
      </div>
    </section>
  )
}
