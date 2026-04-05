'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Eye, Youtube, MessageSquare, TrendingUp,
  Check, ArrowRight, Radio, Sparkles, Tv, Search,
  UserPlus, BarChart3, ImageIcon, Target, ChevronDown,
} from 'lucide-react'
import PricingLink from './_components/PricingLink'
import HeroMockup from './_components/landing/HeroMockup'
import RevealSection from './_components/landing/RevealSection'
import TestimonialsSection from './_components/landing/TestimonialsSection'
import { TrendsMockup, ChannelsMockup, ThumbnailsMockup, DigestMockup } from './_components/landing/FeatureMockups'
import GsapLayer from './_components/landing/GsapLayer'

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <GsapLayer />

      {/* ── Fixed background orbs (scroll with page via position:absolute on body) ── */}
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        {/* Top-left purple orb */}
        <div style={{
          position: 'absolute', top: '-10%', left: '-8%',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(123,97,255,0.13) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
        {/* Top-right pink orb */}
        <div style={{
          position: 'absolute', top: '5%', right: '-10%',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,121,249,0.09) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }} />
        {/* Mid purple orb */}
        <div style={{
          position: 'absolute', top: '40%', left: '50%', transform: 'translateX(-50%)',
          width: 800, height: 400, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(123,97,255,0.07) 0%, transparent 65%)',
          filter: 'blur(60px)',
        }} />
        {/* Bottom-left pink */}
        <div style={{
          position: 'absolute', bottom: '10%', left: '-5%',
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,121,249,0.07) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }} />
        {/* Bottom-right purple */}
        <div style={{
          position: 'absolute', bottom: '5%', right: '-8%',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(123,97,255,0.10) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          NAVBAR
      ═══════════════════════════════════════════════════════════════════ */}
      <nav className="lp-nav-pill lp-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'linear-gradient(135deg, #7B61FF, #e879f9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Eye size={15} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Stalk<span style={{ color: '#9d79ff' }}>.ai</span>
          </span>
        </div>

        <div style={{ flex: 1 }} />

        <div className="lp-nav-links" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <a href="#how-it-works" className="btn-secondary" style={{ padding: '7px 16px', fontSize: 13, textDecoration: 'none' }}>How it works</a>
          <a href="#features" className="btn-secondary" style={{ padding: '7px 16px', fontSize: 13, textDecoration: 'none' }}>Features</a>
          <PricingLink className="btn-secondary" style={{ padding: '7px 16px', fontSize: 13 }}>Pricing</PricingLink>
          <a href="#faq" className="btn-secondary" style={{ padding: '7px 16px', fontSize: 13, textDecoration: 'none' }}>FAQ</a>
          <Link href="/login" className="btn-primary" style={{ padding: '7px 18px', fontSize: 13 }}>
            Start free <ArrowRight size={13} />
          </Link>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════════════
          HERO — Nuevo headline orientado a valor + product preview mejorado
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="hero-section" className="hero-section" style={{
        minHeight: '100dvh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'flex-start',
        padding: '140px 40px 80px', textAlign: 'center', position: 'relative',
        backgroundColor: '#07070f',
        backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(123,97,255,0.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(232,121,249,0.08) 0%, transparent 40%)',
      }}>
        {/* Hero orbs (targeted by GSAP parallax) */}
        <div className="hero-orb-1" aria-hidden="true" style={{
          position: 'absolute', top: '8%', left: '12%',
          width: 380, height: 380, borderRadius: '50%', pointerEvents: 'none',
          background: 'radial-gradient(circle, rgba(123,97,255,0.22) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }} />
        <div className="hero-orb-2" aria-hidden="true" style={{
          position: 'absolute', top: '20%', right: '10%',
          width: 280, height: 280, borderRadius: '50%', pointerEvents: 'none',
          background: 'radial-gradient(circle, rgba(232,121,249,0.18) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
        {/* Subtle grid overlay */}
        <div aria-hidden="true" style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'linear-gradient(rgba(123,97,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(123,97,255,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 30%, black 0%, transparent 100%)',
        }} />

        <div style={{ maxWidth: 860, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(123,97,255,0.12)', border: '1px solid rgba(123,97,255,0.3)',
            borderRadius: 100, padding: '6px 16px', marginBottom: 40,
            fontSize: 12, color: '#a78bfa', fontWeight: 600, letterSpacing: '0.06em',
            textTransform: 'uppercase'
          }}>
            <Radio size={11} /> Tracking YouTube · Twitch · Reddit daily
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(40px, 7vw, 76px)', fontWeight: 800, lineHeight: 1.05,
            marginBottom: 8, letterSpacing: '-3px', color: '#f0f0ff',
          }}>
            Know what works in
          </h1>
          <h1 className="serif-italic gradient-text" style={{
            fontSize: 'clamp(42px, 7.5vw, 82px)', fontWeight: 400, lineHeight: 1.05,
            marginBottom: 32, letterSpacing: '-2px', display: 'block'
          }}>
            your niche — first.
          </h1>

          {/* Description */}
          <p style={{
            fontSize: 19, color: '#8888aa', maxWidth: 580,
            margin: '0 auto 52px', lineHeight: 1.75, fontWeight: 400
          }}>
            Stalk-AI cross-analyzes YouTube channels, Twitch streams and Reddit threads
            to surface trending topics, winning formats and growth opportunities.
            One actionable digest every morning.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/login" className="btn-primary animate-pulse-glow btn-magnetic" style={{ fontSize: 16, padding: '15px 32px' }}>
              Start free — no credit card <ArrowRight size={16} />
            </Link>
            <a href="#how-it-works" className="btn-secondary" style={{ fontSize: 16, padding: '15px 28px' }}>
              See how it works →
            </a>
          </div>

          <p className="mono" style={{ marginTop: 22, color: '#555577', fontSize: 12, letterSpacing: '0.04em' }}>
            free forever · pro from $29/mo
          </p>
        </div>

        {/* ── Platforms strip ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, marginTop: 48, flexWrap: 'wrap' }}>
          {[
            { icon: <Youtube size={18} />, name: 'YouTube', color: '#ff4444' },
            { icon: <Tv size={18} />, name: 'Twitch', color: '#9146ff' },
            { icon: <MessageSquare size={18} />, name: 'Reddit', color: '#ff6314' },
          ].map((p, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              color: '#555577', fontSize: 14, fontWeight: 500
            }}>
              <span style={{ color: p.color }}>{p.icon}</span> {p.name}
            </div>
          ))}
        </div>

        {/* ── Product Preview ── */}
        <HeroMockup />
      </section>

      {/* Section fade transition + purple glow line */}
      <div className="section-fade-in" aria-hidden="true" />
      <div aria-hidden="true" style={{
        height: 1, margin: '0 auto',
        background: 'linear-gradient(90deg, transparent 0%, rgba(123,97,255,0.5) 30%, rgba(232,121,249,0.5) 70%, transparent 100%)',
        maxWidth: 900, position: 'relative', zIndex: 2,
        boxShadow: '0 0 20px 2px rgba(123,97,255,0.25)',
      }} />

      {/* ═══════════════════════════════════════════════════════════════════
          HOW IT WORKS — 3 pasos con ejemplos concretos
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="lp-section" style={{
        padding: '120px 40px', scrollMarginTop: 80
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <p className="mono" style={{
              color: 'var(--text-muted)', fontSize: 11, letterSpacing: '0.12em',
              textTransform: 'uppercase', marginBottom: 16
            }}>
              How it works
            </p>
            <h2 style={{
              fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800,
              marginBottom: 16, letterSpacing: '-1.5px'
            }}>
              From zero to insights{' '}
              <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>in 2 minutes</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 520, margin: '0 auto' }}>
              No complex setup. No API keys. Just pick your niche and let Stalk-AI do the research.
            </p>
          </div>

          <div className="lp-features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              {
                icon: <Search size={24} />,
                title: 'Create a niche',
                desc: 'Name what you cover. Gaming, fitness, finance, cooking — each niche gets its own workspace with channels, trends and thumbnails.',
                color: '#f59e0b',
                mono: '01 / CREATE A NICHE',
                example: { text: 'e.g.', items: ['"Gaming en español"', '"Calisthenics"', '"AI Tools"'] }
              },
              {
                icon: <UserPlus size={24} />,
                title: 'Add channels',
                desc: 'Add YouTube channels or Twitch streamers you want to monitor. Paste a URL — Stalk-AI pulls all their videos and stats automatically.',
                color: '#7B61FF',
                mono: '02 / ADD CHANNELS',
                example: { text: '', items: ['youtube.com/c/MKBHD → synced 20 videos ✓'] }
              },
              {
                icon: <Sparkles size={24} />,
                title: 'Get actionable insights',
                desc: 'Detect trends week-over-week, see which videos are outperforming, analyze thumbnails — all within your niche workspace.',
                color: '#10b981',
                mono: '03 / GET INSIGHTS',
                example: { text: '🔥', items: ['"Speedrun resurgence" +180% vs last week'] }
              },
            ].map((f, i) => (
              <RevealSection key={i} delay={i * 100}>
              <div className="card card-glow" style={{ padding: 36, position: 'relative', overflow: 'hidden' }}>
                <p className="mono" style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 24 }}>
                  {f.mono}
                </p>
                <div style={{
                  width: 52, height: 52, borderRadius: '1.25rem', marginBottom: 24,
                  background: `${f.color}1a`, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', color: f.color,
                  border: `1px solid ${f.color}30`
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14, letterSpacing: '-0.5px' }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: 15, marginBottom: 18 }}>{f.desc}</p>

                {/* Ejemplo concreto */}
                <div className="mono" style={{
                  fontSize: 11, color: 'var(--text-muted)', padding: '10px 14px',
                  background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                  borderRadius: 10, lineHeight: 1.5
                }}>
                  {f.example.text}{' '}
                  <span style={{ color: '#a78bfa' }}>{f.example.items.join(' ')}</span>
                </div>

                <div style={{
                  position: 'absolute', bottom: -40, right: -40,
                  width: 120, height: 120, borderRadius: '50%',
                  background: `radial-gradient(circle, ${f.color}12 0%, transparent 70%)`,
                  pointerEvents: 'none'
                }} />
              </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          DIGEST DEMO — Muestra un digest real con datos accionables
      ═══════════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '120px 40px', borderTop: '1px solid var(--border)'
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="lp-digest-layout" style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center'
          }}>
            {/* Left — copy */}
            <div>
              <p className="mono" style={{
                color: '#a78bfa', fontSize: 11, letterSpacing: '0.12em',
                textTransform: 'uppercase', marginBottom: 16
              }}>
                📬 AI Digests
              </p>
              <h2 style={{
                fontSize: 'clamp(28px, 3.5vw, 42px)', fontWeight: 800,
                marginBottom: 16, letterSpacing: '-1.5px', lineHeight: 1.15
              }}>
                Your morning briefing,{' '}
                <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>powered by AI</span>
              </h2>
              <p style={{
                color: 'var(--text-secondary)', fontSize: 17, lineHeight: 1.75,
                marginBottom: 36, maxWidth: 460
              }}>
                Every day, Stalk-AI cross-analyzes all your sources and surfaces what matters.
                Not just news — actionable intelligence for creators.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {[
                  {
                    emoji: '🎯',
                    title: 'Topics with no competition yet',
                    desc: 'Detects themes trending on Reddit that have zero YouTube coverage. Be first.',
                    color: 'rgba(123,97,255,0.12)'
                  },
                  {
                    emoji: '📈',
                    title: 'Outlier videos in your niche',
                    desc: 'Spots videos performing 3x+ above their channel average. Learn what worked.',
                    color: 'rgba(255,68,68,0.1)'
                  },
                  {
                    emoji: '⚡',
                    title: 'Format and angle suggestions',
                    desc: 'AI analyzes which titles, thumbnails and formats are winning this week.',
                    color: 'rgba(245,158,11,0.1)'
                  },
                ].map((f, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: f.color, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: 16
                    }}>
                      {f.emoji}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{f.title}</div>
                      <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — digest mockup */}
            <div className="card card-glow" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{
                padding: '14px 20px', borderBottom: '1px solid var(--border)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#a78bfa', display: 'flex', alignItems: 'center', gap: 6 }}>
                  ✨ AI Digest — Gaming
                </span>
                <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>Today, 8:00 AM</span>
              </div>
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  {
                    topic: '🔥 "Retro speedruns" resurgence',
                    badge: 'EMERGING', badgeColor: '#10b981', badgeBg: 'rgba(16,185,129,0.12)',
                    desc: '12 Reddit posts in r/speedrun this week (3x normal). Only 2 YouTube videos on the topic. Low competition window.',
                    sources: [
                      { label: 'Reddit 12 posts', color: '#ff6314', bg: 'rgba(255,99,20,0.1)' },
                      { label: 'YouTube 2 videos', color: '#ff4444', bg: 'rgba(255,68,68,0.1)' }
                    ]
                  },
                  {
                    topic: '📈 Outlier: GamerzPro broke out',
                    badge: '6.8x AVG', badgeColor: '#ff7c7c', badgeBg: 'rgba(255,92,92,0.12)',
                    desc: 'His "100 Hours" video hit 312K views vs his 46K average. Hook: first-person challenge with time constraint.',
                    sources: [
                      { label: 'YouTube outlier', color: '#ff4444', bg: 'rgba(255,68,68,0.1)' }
                    ]
                  },
                  {
                    topic: '⚡ Twitch → YouTube pipeline',
                    badge: 'RISING', badgeColor: '#f59e0b', badgeBg: 'rgba(245,158,11,0.12)',
                    desc: '3 gaming streamers posted "best of" compilations this week — all above 2x channel average.',
                    sources: [
                      { label: 'Twitch 3 clips', color: '#9146ff', bg: 'rgba(145,70,255,0.1)' },
                      { label: 'YouTube 3 videos', color: '#ff4444', bg: 'rgba(255,68,68,0.1)' }
                    ]
                  },
                ].map((t, i) => (
                  <div key={i} style={{
                    padding: '14px 16px', background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)', borderRadius: 14
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{t.topic}</span>
                      <span className="mono" style={{
                        fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 100,
                        background: t.badgeBg, color: t.badgeColor, letterSpacing: '0.04em'
                      }}>
                        {t.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 8 }}>
                      {t.desc}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {t.sources.map((s, j) => (
                        <span key={j} className="mono" style={{
                          fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 100,
                          background: s.bg, color: s.color
                        }}>
                          {s.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FEATURES — 4 features con beneficios concretos
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="features" style={{
        padding: '120px 40px', scrollMarginTop: 80
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <p className="mono" style={{
              color: 'var(--text-muted)', fontSize: 11, letterSpacing: '0.12em',
              textTransform: 'uppercase', marginBottom: 16
            }}>
              Features
            </p>
            <h2 style={{
              fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800,
              marginBottom: 16, letterSpacing: '-1.5px'
            }}>
              Everything to{' '}
              <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>dominate your niche</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 500, margin: '0 auto' }}>
              Not just data. Intelligence you can act on today.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {([
              {
                tag: 'TREND DETECTION',
                icon: <TrendingUp size={20} />,
                title: 'Spot trends before they peak',
                desc: 'Week-over-week comparison detects topics that are genuinely rising (+50%), peaking, or fading. Not guesses — real data with cited evidence.',
                stat: { val: 'Week-over-week', rest: 'comparative analysis' },
                color: '#ff4444',
                mockup: <TrendsMockup />,
                reverse: false,
              },
              {
                tag: 'CHANNEL INTELLIGENCE',
                icon: <BarChart3 size={20} />,
                title: 'Deep-dive any channel',
                desc: 'Subscriber growth charts, avg views, 30-day performance — per channel. Each video gets a performance badge: 🔥 viral, ↑ above avg, ↓ below avg.',
                stat: { val: 'Per-video', rest: 'performance badges' },
                color: '#10b981',
                mockup: <ChannelsMockup />,
                reverse: true,
              },
              {
                tag: 'THUMBNAIL ANALYSIS',
                icon: <ImageIcon size={20} />,
                title: 'See which thumbnails win clicks',
                desc: 'AI analyzes the visual patterns behind top-performing thumbnails: colors, faces, text placement, composition. Learn what drives CTR.',
                stat: { val: 'Patterns', rest: 'across your entire niche' },
                color: '#9146ff',
                mockup: <ThumbnailsMockup />,
                reverse: false,
              },
              {
                tag: 'AI INSIGHTS',
                icon: <Target size={20} />,
                title: 'Actionable, not just informational',
                desc: 'Every insight comes with context: why it matters, what you can do about it, and how much opportunity exists. No vanity metrics.',
                stat: { val: 'Daily', rest: 'personalized digests' },
                color: '#7B61FF',
                mockup: <DigestMockup />,
                reverse: true,
              },
            ] as const).map((f, i) => (
              <RevealSection key={i} delay={100}>
                <div
                  className={`lp-feature-row${f.reverse ? ' lp-feature-row-reverse' : ''}`}
                  style={{
                    display: 'flex',
                    flexDirection: f.reverse ? 'row-reverse' : 'row',
                    gap: 64,
                    alignItems: 'center',
                    padding: '72px 0',
                    borderBottom: i < 3 ? '1px solid var(--border)' : 'none',
                  }}
                >
                  {/* Text */}
                  <div style={{ flex: '1 1 0', minWidth: 0 }}>
                    <p className="mono" style={{
                      fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 16
                    }}>
                      {f.tag}
                    </p>
                    <h3 style={{ fontSize: 'clamp(22px, 2.5vw, 30px)', fontWeight: 700, marginBottom: 16, letterSpacing: '-0.5px', lineHeight: 1.2 }}>
                      {f.title}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: 16, marginBottom: 24, maxWidth: 440 }}>
                      {f.desc}
                    </p>
                    <div className="mono shimmer-tag" style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      fontSize: 11, color: 'var(--text-muted)', padding: '6px 12px',
                      background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      borderRadius: 8
                    }}>
                      <span style={{ color: '#a78bfa', fontWeight: 700 }}>{f.stat.val}</span> {f.stat.rest}
                    </div>
                  </div>

                  {/* Live mockup */}
                  <div style={{ flex: '0 0 52%', maxWidth: '52%' }}>
                    {f.mockup}
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          BEFORE / AFTER — Contraste visual del problema vs solución
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="difference-section" style={{ padding: '120px 40px', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <p className="mono" style={{
            color: 'var(--text-muted)', fontSize: 11, letterSpacing: '0.12em',
            textTransform: 'uppercase', marginBottom: 16
          }}>
            The difference
          </p>
          <h2 style={{
            fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800,
            marginBottom: 16, letterSpacing: '-1.5px'
          }}>
            Stop guessing.{' '}
            <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>Start knowing.</span>
          </h2>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24,
            marginTop: 48, textAlign: 'left'
          }} className="lp-comparison-grid">
            {/* Before */}
            <RevealSection direction="left">
              <div className="card" style={{ padding: 32 }}>
                <h3 style={{
                  fontSize: 16, fontWeight: 700, marginBottom: 24,
                  color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8
                }}>
                  😩 Without Stalk-AI
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    '2+ hours scrolling YouTube, Reddit, Twitch daily',
                    'Guessing which topics will work',
                    'Missing trends until competitors already covered them',
                    'No idea which thumbnails actually drive clicks',
                    'Flying blind on what your niche audience wants',
                  ].map((item, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5
                    }}>
                      <span style={{ color: '#ff5c5c', flexShrink: 0, marginTop: 1 }}>✗</span> {item}
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>

            {/* After */}
            <RevealSection direction="right" delay={100}>
              <div style={{
                padding: 32, borderRadius: '1.5rem',
                background: 'linear-gradient(135deg, rgba(123,97,255,0.08), rgba(123,97,255,0.02))',
                border: '1px solid rgba(123,97,255,0.25)'
              }}>
                <h3 style={{
                  fontSize: 16, fontWeight: 700, marginBottom: 24,
                  color: '#a78bfa', display: 'flex', alignItems: 'center', gap: 8
                }}>
                  🚀 With Stalk-AI
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    'One 5-minute digest covers everything',
                    'Data-backed topics with proof they\'re rising',
                    'Spot trends days before they peak',
                    'Know exactly what thumbnail styles win',
                    'Daily insights on what your audience craves',
                  ].map((item, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.5
                    }}>
                      <span style={{ color: '#10b981', flexShrink: 0, marginTop: 1 }}>✓</span> {item}
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      <TestimonialsSection />

      {/* ═══════════════════════════════════════════════════════════════════
          PRICING
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="pricing" className="lp-section" style={{
        padding: '120px 40px', scrollMarginTop: '90px'
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <p className="mono" style={{
              color: 'var(--text-muted)', fontSize: 11, letterSpacing: '0.12em',
              textTransform: 'uppercase', marginBottom: 16
            }}>
              Pricing
            </p>
            <h2 style={{
              fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 800,
              marginBottom: 16, letterSpacing: '-1.5px'
            }}>
              Simple pricing.{' '}
              <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>No surprises.</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 18 }}>
              Start free. Upgrade when the insights pay for themselves.
            </p>
          </div>

          <div className="lp-pricing-grid" style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, alignItems: 'start'
          }}>
            {[
              {
                name: 'Free',
                price: '0',
                desc: 'Perfect to explore what Stalk-AI can do.',
                features: [
                  'Up to 3 niches',
                  '3 channels per niche',
                  'YouTube only',
                  '1 manual digest per day',
                ],
                cta: 'Start free',
                href: '/login',
                highlight: false
              },
              {
                name: 'Pro',
                price: '29',
                desc: 'For creators who need an unfair advantage.',
                features: [
                  'Up to 10 niches',
                  '15 channels per niche',
                  'YouTube + Reddit + Twitch',
                  'Daily AI digest by email every morning',
                  'Weekly trend email every Monday',
                  'Channel deep-dive with growth charts',
                  'Unlimited on-demand generations',
                ],
                cta: 'Get Pro',
                href: '/api/stripe/checkout?plan=pro',
                highlight: true
              },
              {
                name: 'Ultra',
                price: '79',
                desc: 'For serious creators who want the deepest insights.',
                features: [
                  'Unlimited niches & channels',
                  'Everything in Pro',
                  'Deep Video Analysis — Gemini 2.5 analyzes hook, structure & what you can replicate',
                  'Priority support',
                  'Early access to new features',
                ],
                cta: 'Get Ultra',
                href: '/api/stripe/checkout?plan=ultra',
                highlight: false
              }
            ].map((plan, i) => (
              <RevealSection key={i} delay={i * 100}>
              <motion.div
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ duration: 0.2 }}
                className={plan.highlight ? 'pricing-pro' : ''}
                style={{
                  padding: 36, borderRadius: '2rem',
                  border: plan.highlight ? '1px solid rgba(123,97,255,0.5)' : '1px solid var(--border)',
                  background: plan.highlight
                    ? 'linear-gradient(160deg, rgba(123,97,255,0.15), rgba(232,121,249,0.05))'
                    : 'var(--bg-card)',
                  position: 'relative',
                  boxShadow: plan.highlight ? '0 0 50px rgba(123,97,255,0.12)' : 'none',
                }}>
                {plan.highlight && (
                  <div style={{
                    position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)',
                    background: 'linear-gradient(135deg, #7B61FF, #e879f9)',
                    color: 'white', fontSize: 11, fontWeight: 700, padding: '4px 14px',
                    borderRadius: 100, whiteSpace: 'nowrap', letterSpacing: '0.04em'
                  }}>
                    Most Popular
                  </div>
                )}
                <div style={{ marginBottom: 28 }}>
                  <p className="mono" style={{
                    fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em',
                    textTransform: 'uppercase', marginBottom: 12
                  }}>
                    {plan.name}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontSize: 52, fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-3px' }}>
                      ${plan.price}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: 16 }}>/month</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>{plan.desc}</p>
                </div>
                <ul style={{ listStyle: 'none', marginBottom: 36 }}>
                  {plan.features.map((f, j) => (
                    <li key={j} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      marginBottom: 12, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6
                    }}>
                      <Check size={14} color="var(--success)" style={{ marginTop: 2, flexShrink: 0 }} /> {f}
                    </li>
                  ))}
                </ul>
                <Link href={plan.href} className={plan.highlight ? 'btn-primary' : 'btn-secondary'} style={{
                  width: '100%', justifyContent: 'center', display: 'flex'
                }}>
                  {plan.cta}
                </Link>
              </motion.div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FAQ
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="faq" style={{
        padding: '120px 40px', scrollMarginTop: 80
      }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <p className="mono" style={{
            color: 'var(--text-muted)', fontSize: 11, letterSpacing: '0.12em',
            textTransform: 'uppercase', marginBottom: 16
          }}>
            FAQ
          </p>
          <h2 style={{
            fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 800,
            marginBottom: 48, letterSpacing: '-1.5px'
          }}>
            Common{' '}
            <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>questions</span>
          </h2>

          <div style={{ textAlign: 'left' }}>
            {[
              {
                q: 'What exactly does Stalk-AI do?',
                a: 'Stalk-AI monitors YouTube channels, Twitch streams and Reddit subreddits in your niche. Our AI cross-analyzes all the content to detect trending topics, winning formats and growth opportunities — and delivers it as a simple daily digest you can act on.'
              },
              {
                q: 'How is this different from VidIQ or TubeBuddy?',
                a: 'VidIQ and TubeBuddy focus on optimizing YOUR channel — SEO, tags, thumbnails. Stalk-AI focuses on understanding your NICHE — what topics are trending, what competitors are doing, and where the opportunities are. They optimize execution; we inform strategy. They\'re complementary tools.'
              },
              {
                q: 'Do I need to be a big creator to benefit?',
                a: 'Not at all. Stalk-AI is most valuable for creators who are growing — knowing which topics and formats are working in your niche helps you make every video count, regardless of your current audience size.'
              },
              {
                q: 'How often are the digests updated?',
                a: 'Free users get 1 manual digest per day. Pro and Ultra users receive an automated AI digest every morning via email, plus a weekly trend report every Monday comparing this week vs last week. All plans can generate digests on-demand from the dashboard anytime.'
              },
              {
                q: 'Can I cancel anytime?',
                a: 'Yes. No contracts, no hidden fees. Cancel from your settings page and keep access until the end of your billing period.'
              },
              {
                q: 'What\'s "Deep Video Analysis" in the Ultra plan?',
                a: 'Powered by Gemini 2.5, it watches the full YouTube video and analyzes the hook, structure, pacing and why it performed well — giving you a breakdown of what you can replicate in your own content.'
              },
            ].map((faq, i) => (
              <details key={i} className="gsap-faq-item" style={{ borderBottom: '1px solid var(--border)' }}>
                <summary style={{
                  padding: '20px 0', fontSize: 16, fontWeight: 500,
                  cursor: 'pointer', listStyle: 'none', display: 'flex',
                  justifyContent: 'space-between', alignItems: 'center',
                  color: 'var(--text-primary)',
                }}>
                  {faq.q}
                  <ChevronDown size={18} color="var(--text-muted)" style={{ flexShrink: 0, transition: 'transform 0.2s' }} />
                </summary>
                <p style={{
                  paddingBottom: 20, fontSize: 15, color: 'var(--text-secondary)',
                  lineHeight: 1.7
                }}>
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════════════════ */}
      <section style={{
        padding: '120px 40px', borderTop: '1px solid var(--border)',
        textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        {/* Glow */}
        <div style={{
          position: 'absolute', bottom: -200, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(123,97,255,0.1) 0%, transparent 65%)',
          pointerEvents: 'none'
        }} />

        <h2 className="gsap-cta-heading" style={{
          fontSize: 'clamp(32px, 4.5vw, 52px)', fontWeight: 800,
          marginBottom: 16, letterSpacing: '-1.5px', position: 'relative',
          maxWidth: 600, margin: '0 auto 16px'
        }}>
          Stop scrolling for ideas.{' '}
          <span className="serif-italic gradient-text" style={{ fontWeight: 400 }}>Start knowing.</span>
        </h2>
        <p style={{
          color: 'var(--text-secondary)', fontSize: 18, maxWidth: 500,
          margin: '0 auto 40px', lineHeight: 1.7
        }}>
          Join creators who wake up every morning knowing exactly what to create. Free forever — no credit card needed.
        </p>
        <Link href="/login" className="btn-primary animate-pulse-glow btn-magnetic" style={{
          fontSize: 16, padding: '15px 36px', position: 'relative'
        }}>
          Start free — takes 2 minutes <ArrowRight size={16} />
        </Link>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════════ */}
      <footer className="lp-footer footer-glow" style={{
        background: '#060610',
        borderTop: '1px solid var(--border)',
        borderRadius: '2.5rem 2.5rem 0 0',
        marginTop: 2,
        padding: '48px 40px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        color: 'var(--text-muted)', fontSize: 14
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Eye size={16} color="#7B61FF" />
          <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Stalk.ai</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="status-dot" />
          <span className="mono" style={{ fontSize: 11, color: '#10b981', letterSpacing: '0.06em' }}>System Active</span>
        </div>

        <span>© 2026 Stalk.ai. All rights reserved.</span>

        <div className="lp-footer-links" style={{ display: 'flex', gap: 24 }}>
          <Link href="/login" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Sign in</Link>
          <Link href="/privacy" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</Link>
          <Link href="/terms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms of Service</Link>
        </div>
      </footer>
    </div>
  )
}
