import RevealSection from './RevealSection'

const testimonials = [
  {
    quote: 'I found a topic with zero YouTube competition that had 12K Reddit posts. Made a video, got 180K views. Stalk-AI paid for itself 100x over.',
    author: 'Alex R.',
    role: 'Gaming creator · 45K subs',
    avatar: 'AR',
    color: '#7c3aed',
  },
  {
    quote: 'The thumbnail analysis is insane. I changed my style based on what it detected and my CTR went from 3.1% to 6.8% in two weeks.',
    author: 'Maria K.',
    role: 'Fitness creator · 120K subs',
    avatar: 'MK',
    color: '#db2777',
  },
  {
    quote: 'I used to spend 3 hours every Sunday researching my niche manually. Now the Monday digest does it for me and it\'s more accurate.',
    author: 'James T.',
    role: 'Finance creator · 28K subs',
    avatar: 'JT',
    color: '#0891b2',
  },
  {
    quote: 'Spotted the "Beginner to Pro challenge" format emerging 2 weeks before it blew up. Was one of the first in my niche to cover it.',
    author: 'Sofia L.',
    role: 'Tech creator · 67K subs',
    avatar: 'SL',
    color: '#059669',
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
            Creators who use Stalk-AI
          </p>
          <h2 style={{
            fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800,
            marginBottom: 16, letterSpacing: '-1.5px',
          }}>
            Real results.{' '}
            <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>Real creators.</span>
          </h2>
        </RevealSection>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }} className="lp-features-2col">
          {testimonials.map((t, i) => (
            <RevealSection key={i} delay={i * 80}>
              <div
                className="card"
                style={{ padding: 28, height: '100%', transition: 'border-color 0.2s, background 0.2s' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(124,58,237,0.35)'
                  e.currentTarget.style.background = 'rgba(124,58,237,0.04)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = ''
                  e.currentTarget.style.background = ''
                }}
              >
                {/* Stars */}
                <div style={{ display: 'flex', gap: 2, marginBottom: 14 }}>
                  {Array(5).fill(0).map((_, j) => (
                    <span key={j} style={{ color: '#f59e0b', fontSize: 13 }}>★</span>
                  ))}
                </div>

                <p style={{
                  fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.75,
                  marginBottom: 20, fontStyle: 'italic',
                }}>
                  "{t.quote}"
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: t.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 800, color: 'white', flexShrink: 0,
                  }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{t.author}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  )
}
