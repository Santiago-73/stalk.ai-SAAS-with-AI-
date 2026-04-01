'use client'
import { motion } from 'framer-motion'
import { CSSProperties, ReactNode } from 'react'

interface Props {
  children: ReactNode
  delay?: number          // milliseconds (backward-compatible)
  direction?: 'up' | 'down' | 'left' | 'right'
  style?: CSSProperties
  className?: string
}

const offsets = {
  up:    { y: 32, x: 0 },
  down:  { y: -32, x: 0 },
  left:  { x: 40, y: 0 },
  right: { x: -40, y: 0 },
}

export default function RevealSection({ children, delay = 0, direction = 'up', style, className }: Props) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, ...offsets[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{
        duration: 0.55,
        delay: delay / 1000,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      {children}
    </motion.div>
  )
}
