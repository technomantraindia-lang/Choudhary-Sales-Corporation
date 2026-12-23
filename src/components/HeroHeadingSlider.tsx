'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import styles from './home.module.css'

type Slide = {
  line1: string
  line2: string
  line3: string
  sub: string
}

type Props = {
  firstLine1?: string | null
  firstLine2?: string | null
  firstLine3?: string | null
  firstSub?: string | null
}

export function HeroHeadingSlider({ firstLine1, firstLine2, firstLine3, firstSub }: Props) {
  const slides: Slide[] = [
    {
      line1: firstLine1 || 'Your Trusted Partner',
      line2: firstLine2 || 'in Industrial Metal',
      line3: firstLine3 || 'Solutions.',
      sub: firstSub || 'Quality materials. Reliable supply. Since 2010.',
    },
    {
      line1: 'Precision Steel,',
      line2: 'Aluminium, Copper',
      line3: '& Brass Stock.',
      sub: 'Sheets, plates, bars, pipes and coils ready for dispatch.',
    },
    {
      line1: 'Built on Quality.',
      line2: 'Delivered On Time',
      line3: 'Every Single Order.',
      sub: 'Competitive pricing & dependable sourcing from Vadodara.',
    },
  ]

  const [index, setIndex] = useState(0)
  const contentRef = useRef<HTMLDivElement>(null)
  const reducedRef = useRef(false)

  useEffect(() => {
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedRef.current) return

    const timer = window.setInterval(() => {
      const el = contentRef.current
      if (!el) {
        setIndex((prev) => (prev + 1) % slides.length)
        return
      }
      gsap.to(el.children, {
        y: -22,
        opacity: 0,
        duration: 0.42,
        ease: 'power2.in',
        stagger: 0.05,
        onComplete: () => {
          setIndex((prev) => (prev + 1) % slides.length)
        },
      })
    }, 4200)

    return () => window.clearInterval(timer)
  }, [slides.length])

  useEffect(() => {
    if (reducedRef.current) return
    const el = contentRef.current
    if (!el) return

    gsap.fromTo(
      el.children,
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity',
      },
    )
  }, [index])

  const current = slides[index]

  function goTo(i: number) {
    if (i === index) return
    if (reducedRef.current) {
      setIndex(i)
      return
    }
    const el = contentRef.current
    if (!el) {
      setIndex(i)
      return
    }
    gsap.to(el.children, {
      y: -18,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => setIndex(i),
    })
  }

  return (
    <div className={styles.heroSlider}>
      <div ref={contentRef} className={styles.heroSlideText}>
        <h1 className={styles.heroTitle}>
          <span>{current.line1}</span>
          <span>{current.line2}</span>
          <span>
            <span className={styles.accent}>{current.line3}</span>
          </span>
        </h1>
        <span className={styles.heroRule} aria-hidden="true" />
        <p className={styles.heroText}>{current.sub}</p>
      </div>
      <div className={styles.heroDots} role="tablist" aria-label="Hero headline slides">
        {slides.map((s, i) => (
          <button
            key={s.line1}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Show headline ${i + 1}: ${s.line1}`}
            className={`${styles.heroDot} ${i === index ? styles.heroDotOn : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  )
}
