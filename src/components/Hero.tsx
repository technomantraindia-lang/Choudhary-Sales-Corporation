'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Pic } from './Pic'
import { Icon } from './Icon'
import { useReducedMotion } from './useReducedMotion'
import type { Pic as PicType } from '@/lib/types'
import styles from './home.module.css'

export type ShowcaseItem = { href: string; pic: PicType | null; caption: string; subtitle: string; thumb: string }

const INTERVAL = 4500

export function HeroShowcase({ items }: { items: ShowcaseItem[] }) {
  const n = items.length
  const [i, setI] = useState(0)
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [hidden, setHidden] = useState(false)
  const reduced = useReducedMotion()
  const touchX = useRef<number | null>(null)
  const paused = hover || focus || hidden

  useEffect(() => {
    const on = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  const next = useCallback(() => setI((x) => (x + 1) % n), [n])
  const prev = useCallback(() => setI((x) => (x + n - 1) % n), [n])

  // A fresh 4.5 s timer starts whenever the slide changes or the pause ends.
  useEffect(() => {
    if (reduced || paused || n < 2) return
    const t = setTimeout(next, INTERVAL)
    return () => clearTimeout(t)
  }, [i, reduced, paused, n, next])

  if (!n) return null
  const cur = items[i]

  return (
    <div
      className={`in ${styles.showcase}`}
      style={{ animationDelay: '0.3s' }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocus(false)
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 40) (dx < 0 ? next : prev)()
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured products"
    >
      <div className={styles.stage}>
        {items.map((it, idx) => {
          const on = idx === i
          return (
            <div
              key={it.href + idx}
              className={styles.slide}
              aria-hidden={!on}
              style={{
                opacity: on ? 1 : 0,
                transform: `scale(${on ? 1 : 1.18})`,
                clipPath: on ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)',
              }}
            >
              <div className="kb" style={{ position: 'absolute', inset: 0 }}>
                <Pic pic={it.pic} alt={it.caption} sizes="(max-width: 900px) 100vw, 600px" priority={idx === 0} />
              </div>
            </div>
          )
        })}
        <Link href={cur.href} className={styles.stageLink} tabIndex={-1} aria-hidden="true" />
        <div className={styles.caption}>
          <Link href={cur.href} className={styles.captionText} aria-live={paused || reduced ? 'polite' : 'off'}>
            {items.map((it, idx) => (
              <span key={idx} className={styles.captionItem} aria-hidden={idx !== i} style={{ opacity: idx === i ? 1 : 0, transform: `translateY(${idx === i ? 0 : 18}px)` }}>
                <span className={styles.captionName}>{it.caption}</span>
                <span className={styles.captionSub}>{it.subtitle}</span>
              </span>
            ))}
          </Link>
          <div className={styles.arrows}>
            <button type="button" className="circle-btn press" onClick={prev} aria-label="Previous product">
              <Icon name="back" size={20} />
            </button>
            <button type="button" className="circle-btn red press" onClick={next} aria-label="Next product">
              <Icon name="arrow" size={20} />
            </button>
          </div>
        </div>
      </div>
      <div className={styles.thumbs}>
        {items.map((it, idx) => {
          const on = idx === i
          return (
            <button key={idx} type="button" className={`press ${styles.thumb}`} aria-pressed={on} aria-label={`Show ${it.thumb}`} style={{ borderColor: on ? 'var(--red)' : 'transparent' }} onClick={() => setI(idx)}>
              <span className={styles.thumbImg}>
                <Pic pic={it.pic} alt="" sizes="120px" />
              </span>
              <span className={styles.thumbLabel}>{it.thumb}</span>
              <span
                key={on ? `${i}-${paused}` : 'off'}
                className={styles.thumbBar}
                style={{ transform: `scaleX(${on ? 1 : 0})`, animation: on && !paused && !reduced ? `barA ${INTERVAL}ms linear backwards` : 'none' }}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
