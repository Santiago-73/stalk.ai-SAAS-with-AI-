'use client'

import { useEffect } from 'react'

export default function GsapLayer() {
  useEffect(() => {
    let ctx: { revert: () => void } | null = null
    const cleanups: (() => void)[] = []

    const init = async () => {
      const { gsap } = await import('gsap')
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      gsap.registerPlugin(ScrollTrigger)

      ctx = gsap.context(() => {

        // ── 1. Nav: glow border on scroll ────────────────────────────────
        const nav = document.querySelector('.lp-nav-pill') as HTMLElement | null
        if (nav) {
          ScrollTrigger.create({
            start: 'top -60',
            end: 'max',
            onUpdate(self) {
              const p = Math.min(self.progress * 8, 1)
              nav.style.borderColor = `rgba(123, 97, 255, ${0.18 + p * 0.32})`
              nav.style.boxShadow = `0 4px 24px rgba(0,0,0,${0.2 + p * 0.3}), 0 0 ${p * 40}px rgba(123,97,255,${p * 0.12})`
              nav.style.background = `rgba(10, 10, 20, ${0.92 + p * 0.07})`
            },
          })
        }

        // ── 2. Hero orbs: parallax at different speeds ────────────────────
        const heroSection = document.querySelector('.hero-section') as HTMLElement | null
        if (heroSection) {
          const orb1 = heroSection.querySelector('.hero-orb-1') as HTMLElement | null
          const orb2 = heroSection.querySelector('.hero-orb-2') as HTMLElement | null
          if (orb1) {
            gsap.to(orb1, {
              y: -150,
              ease: 'none',
              scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: 2,
              },
            })
          }
          if (orb2) {
            gsap.to(orb2, {
              y: -80,
              x: 40,
              ease: 'none',
              scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: 3,
              },
            })
          }
        }

        // ── 3. Section labels: slide-in from left ────────────────────────
        const monoLabels = document.querySelectorAll('.gsap-label') as NodeListOf<HTMLElement>
        monoLabels.forEach(el => {
          gsap.from(el, {
            x: -20,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          })
        })

        // ── 4. Pricing cards: cascade up with stagger ────────────────────
        const pricingCards = document.querySelectorAll('.gsap-pricing-card') as NodeListOf<HTMLElement>
        if (pricingCards.length) {
          gsap.from(pricingCards, {
            y: 60,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: pricingCards[0].closest('section') || pricingCards[0],
              start: 'top 78%',
              toggleActions: 'play none none none',
            },
          })
        }

        // ── 5. FAQ items: stagger fade ────────────────────────────────────
        const faqItems = document.querySelectorAll('.gsap-faq-item') as NodeListOf<HTMLElement>
        if (faqItems.length) {
          gsap.from(faqItems, {
            y: 30,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: faqItems[0].closest('section') || faqItems[0],
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          })
        }

        // ── 6. Final CTA heading: scale from 95% ─────────────────────────
        const ctaHeading = document.querySelector('.gsap-cta-heading') as HTMLElement | null
        if (ctaHeading) {
          gsap.from(ctaHeading, {
            scale: 0.95,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: ctaHeading,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          })
        }

      })

      // ── 7. Magnetic buttons (mouse-tracking) ─────────────────────────────
      const magneticBtns = document.querySelectorAll('.btn-magnetic') as NodeListOf<HTMLElement>
      magneticBtns.forEach(btn => {
        const onEnter = () => {
          btn.style.transition = 'transform 0.1s ease, box-shadow 0.2s ease'
        }
        const onMove = (e: MouseEvent) => {
          const r = btn.getBoundingClientRect()
          const dx = (e.clientX - r.left - r.width / 2) * 0.3
          const dy = (e.clientY - r.top - r.height / 2) * 0.3
          btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`
          btn.style.boxShadow = `0 8px 40px rgba(123, 97, 255, 0.45), 0 0 0 1px rgba(123,97,255,0.3)`
        }
        const onLeave = () => {
          btn.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease'
          btn.style.transform = ''
          btn.style.boxShadow = ''
        }
        btn.addEventListener('mouseenter', onEnter)
        btn.addEventListener('mousemove', onMove)
        btn.addEventListener('mouseleave', onLeave)
        cleanups.push(() => {
          btn.removeEventListener('mouseenter', onEnter)
          btn.removeEventListener('mousemove', onMove)
          btn.removeEventListener('mouseleave', onLeave)
        })
      })
    }

    init()

    return () => {
      ctx?.revert()
      cleanups.forEach(c => c())
    }
  }, [])

  return null
}
