'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from './useReducedMotion'

export type CounterItem = { label: string; to: number; from?: number }

/** Numbers that count up once when they scroll into view. Final numbers are in the page from the start. */
export function Counters({ items, className, itemClass, numClass, labelClass }: { items: CounterItem[]; className?: string; itemClass?: string; numClass?: string; labelClass?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') return
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const x = Math.min(1, (now - start) / 1400)
          setK(1 - Math.pow(1 - x, 3))
          if (x < 1) raf = requestAnimationFrame(tick)
        }
        setK(0)
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [reduced])

  return (
    <div ref={ref} className={className}>
      {items.map((it) => {
        const from = it.from ?? 0
        return (
          <div key={it.label} className={itemClass}>
            <span className={numClass}>
              <span className="sr-only">{it.to}</span>
              <span aria-hidden="true">{Math.round(from + (it.to - from) * k)}</span>
            </span>
            <span className={labelClass}>{it.label}</span>
          </div>
        )
      })}
    </div>
  )
}
