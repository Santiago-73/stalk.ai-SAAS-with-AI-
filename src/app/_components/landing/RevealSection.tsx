'use client'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { CSSProperties, ReactNode } from 'react'

interface Props {
  children: ReactNode
  delay?: number
  direction?: 'up' | 'left' | 'right'
  style?: CSSProperties
  className?: string
}

const transforms = {
  up: 'translateY(28px)',
  left: 'translateX(-28px)',
  right: 'translateX(28px)',
}

export default function RevealSection({ children, delay = 0, direction = 'up', style, className }: Props) {
  const { ref, isVisible } = useScrollReveal()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'none' : transforms[direction],
        transition: `opacity 0.55s ease ${delay}ms, transform 0.55s ease ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
