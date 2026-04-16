'use client'
import { motion } from 'framer-motion'
import { Eye, ChevronDown, LayoutDashboard, Users, TrendingUp, ImageIcon, BellRing, Settings } from 'lucide-react'

export default function HeroMockup() {
  return (
    <motion.div
      className="lp-mock-preview"
      style={{ maxWidth: 1060, margin: '40px auto 0', position: 'relative', width: '100%' }}
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* Animated glow */}
      <motion.div
        style={{
          position: 'absolute', bottom: -100, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floating wrapper */}
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'relative' }}
      >
        <div style={{
          padding: 2, borderRadius: '2rem', overflow: 'hidden',
          border: '1px solid rgba(124,58,237,0.3)',
          boxShadow: '0 0 60px rgba(124,58,237,0.15)',
        }}>
          {/* Browser chrome */}
          <div style={{
            background: 'var(--bg-card)',
            borderTopLeftRadius: 'calc(2rem - 2px)',
            borderTopRightRadius: 'calc(2rem - 2px)',
            padding: '12px 20px', borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f57' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#28c840' }} />
            <span className="mono" style={{
              flex: 1, textAlign: 'center', fontSize: 11,
              color: 'var(--text-muted)', letterSpacing: '0.03em',
            }}>
              stalk-ai.com/dashboard/niche/gaming/thumbnails
            </span>
            <div style={{ width: 30 }} />
          </div>

          <div style={{
            background: 'var(--bg-card)',
            borderBottomLeftRadius: 'calc(2rem - 2px)',
            borderBottomRightRadius: 'calc(2rem - 2px)',
            display: 'grid', gridTemplateColumns: '200px 1fr', minHeight: 460,
          }}>
            {/* Sidebar */}
            <div className="lp-mock-sidebar" style={{
              borderRight: '1px solid var(--border)', padding: '20px 12px',
              display: 'flex', flexDirection: 'column', gap: 4,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px', marginBottom: 16 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7B61FF, #e879f9)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Eye size={12} color="white" />
                </div>
                <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--text-primary)' }}>
                  Stalk<span style={{ color: '#9d79ff' }}>.ai</span>
                </span>
              </div>

              <div style={{
                padding: '8px 10px', borderRadius: 10, marginBottom: 4,
                background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 5,
                    background: 'rgba(124,58,237,0.35)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, fontWeight: 800, color: '#a78bfa',
                  }}>G</div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>Gaming</span>
                </div>
                <ChevronDown size={11} color="var(--text-muted)" />
              </div>

              {[
                { label: 'Overview', icon: <LayoutDashboard size={12} /> },
                { label: 'Channels', icon: <Users size={12} /> },
                { label: 'Trends', icon: <TrendingUp size={12} /> },
                { label: 'Thumbnails', icon: <ImageIcon size={12} />, active: true },
              ].map((item) => (
                <div key={item.label} style={{
                  padding: '7px 10px 7px 18px', borderRadius: 9, fontSize: 12, fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 7,
                  background: item.active ? 'rgba(124,58,237,0.12)' : 'transparent',
                  color: item.active ? '#a78bfa' : 'var(--text-muted)',
                }}>
                  {item.icon} {item.label}
                </div>
              ))}

              <div style={{ height: 1, background: 'var(--border)', margin: '6px 0' }} />

              {[
                { label: 'Digest', icon: <BellRing size={12} /> },
                { label: 'Settings', icon: <Settings size={12} /> },
              ].map((item) => (
                <div key={item.label} style={{
                  padding: '7px 10px', borderRadius: 9, fontSize: 12, fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-muted)',
                }}>
                  {item.icon} {item.label}
                </div>
              ))}
            </div>

            {/* Main — Thumbnails AI Insights */}
            <div style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>AI Insights</div>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                    Gaming · 7 channels · 47 thumbnails analyzed
                  </div>
                </div>
                <div style={{
                  padding: '6px 14px', borderRadius: 8,
                  background: 'linear-gradient(135deg, #7c3aed, #9d5cf6)',
                  color: 'white', fontSize: 11, fontWeight: 700, cursor: 'pointer',
                }}>
                  Analyze Thumbnails
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                <div style={{
                  padding: '12px 14px', borderRadius: 12,
                  background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#10b981', marginBottom: 6, letterSpacing: '0.04em' }}>
                    ✓ WHAT WORKS
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    High-stakes titles with money/reward. Faces showing strong emotion. Numerical scale in thumbnail.
                  </div>
                </div>
                <div style={{
                  padding: '12px 14px', borderRadius: 12,
                  background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)',
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#ef4444', marginBottom: 6, letterSpacing: '0.04em' }}>
                    ✗ WHAT TO AVOID
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    Abstract references without context. Low-contrast text on busy backgrounds.
                  </div>
                </div>
              </div>

              <div className="mono" style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 10 }}>
                TOP PERFORMERS
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {[
                  { score: '9.2', gradient: 'linear-gradient(135deg, #431407, #7c2d12)', title: 'Subscribe for an iPhone' },
                  { score: '8.8', gradient: 'linear-gradient(135deg, #064e3b, #065f46)', title: 'Flip a Coin, Win $30,000' },
                  { score: '8.1', gradient: 'linear-gradient(135deg, #1e1b4b, #312e81)', title: 'Guess What Age Punched You' },
                ].map((thumb, i) => (
                  <motion.div
                    key={i}
                    style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', aspectRatio: '16/9' }}
                    animate={i === 0 ? { boxShadow: ['0 0 0px rgba(124,58,237,0)', '0 0 12px rgba(124,58,237,0.5)', '0 0 0px rgba(124,58,237,0)'] } : {}}
                    transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
                  >
                    <div style={{
                      width: '100%', height: '100%', background: thumb.gradient,
                      display: 'flex', alignItems: 'flex-end', padding: '6px 8px',
                    }}>
                      <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.9)', fontWeight: 600, lineHeight: 1.3 }}>
                        {thumb.title}
                      </span>
                    </div>
                    <div style={{
                      position: 'absolute', top: 6, right: 6,
                      background: 'rgba(0,0,0,0.75)', color: 'white',
                      fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 4,
                    }}>
                      <motion.span
                        animate={i === 0 ? { opacity: [1, 0.4, 1] } : {}}
                        transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 4 }}
                      >
                        {thumb.score}
                      </motion.span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
