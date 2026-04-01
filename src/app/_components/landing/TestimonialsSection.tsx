import RevealSection from './RevealSection'

const stats = [
  {
    value: '3',
    label: 'Platforms analyzed',
    sub: 'YouTube, Twitch & Reddit',
    color: '#7B61FF',
    bg: 'rgba(123,97,255,0.1)',
  },
  {
    value: 'Daily',
    label: 'Fresh digest',
    sub: 'Every morning at 8 AM',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
  },
  {
    value: '2 min',
    label: 'Setup time',
    sub: 'From signup to first insights',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
  },
  {
    value: 'Free',
    label: 'To start',
    sub: 'No credit card required',
    color: '#e879f9',
    bg: 'rgba(232,121,249,0.1)',
  },
]

export default function TestimonialsSection() {
  return (
    <section style={{ padding: '120px 40px', borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <RevealSection style={{ textAlign: 'center', marginBottom: 64 }}>
          <p className="mono" style={{
            color: 'var(--text-muted)', fontSize: 11, letterSpacing: '0.12em',
            textTransform: 'uppercase', marginBottom: 16,
          }}>
            Built for creators who move fast
          </p>
          <h2 style={{
            fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800,
            marginBottom: 16, letterSpacing: '-1.5px',
          }}>
            Everything you need.{' '}
            <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>Nothing you don't.</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 480, margin: '0 auto' }}>
            Designed to replace hours of manual niche research with one daily digest.
          </p>
        </RevealSection>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }} className="lp-features-grid">
          {stats.map((s, i) => (
            <RevealSection key={i} delay={i * 80}>
              <div className="card" style={{ padding: 32, textAlign: 'center' }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '1.25rem', margin: '0 auto 20px',
                  background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `1px solid ${s.color}30`,
                }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: s.color }}>{s.value}</span>
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>
                  {s.label}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {s.sub}
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  )
}
