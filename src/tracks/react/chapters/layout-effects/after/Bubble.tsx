import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { topOf } from './measure'
import { slowPhone } from './phone'

/** Stands above its button. If there is no room, it goes below. */
export function Bubble({ children }: { children: ReactNode }) {
  const bubble = useRef<HTMLParagraphElement>(null)
  const [side, setSide] = useState<'above' | 'below'>('above')

  useLayoutEffect(() => {
    if (topOf(bubble.current!) < 0) setSide('below')
  }, [])

  slowPhone()

  return (
    <p
      ref={bubble}
      role="tooltip"
      style={{
        position: 'absolute',
        right: 0,
        [side === 'above' ? 'bottom' : 'top']: '120%',
        zIndex: 1,
        width: 210,
        margin: 0,
        padding: 12,
        borderRadius: 12,
        background: '#2b2118',
        color: '#fff',
      }}
    >
      {children}
    </p>
  )
}
