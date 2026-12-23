'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Icon } from './Icon'
import styles from './home.module.css'

const DEFAULT_STEPS = [
  {
    num: '1',
    tone: 'navy' as const,
    title: 'Share requirement',
    text: 'Send the metal, grade, size and quantity by form, phone or WhatsApp.',
  },
  {
    num: '2',
    tone: 'red' as const,
    title: 'Confirm details',
    text: 'We confirm temper, size and availability with you.',
  },
  {
    num: '3',
    tone: 'navy' as const,
    title: 'Receive quote',
    text: 'You get the price for the material you need.',
  },
  {
    num: '4',
    tone: 'red' as const,
    title: 'Get delivery',
    text: 'Material is arranged for dispatch or pickup.',
  },
]

function StepIllustration({ index }: { index: number }) {
  if (index === 0) {
    // Document + red pencil
    return (
      <svg viewBox="0 0 72 64" width="66" height="58" fill="none" aria-hidden="true">
        <path
          d="M16 9a3 3 0 0 1 3-3h20l11 11v36a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V9Z"
          stroke="#0a1e44"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M39 6v11h11" stroke="#0a1e44" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M23 24h14M23 32h12M23 40h8" stroke="#0a1e44" strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M42.5 47.5l13-13a3 3 0 0 1 4.2 4.2l-13 13-5.6 1.4 1.4-5.6Z"
          fill="#fff"
          stroke="#b91c1c"
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        <path d="M52 38l4 4" stroke="#b91c1c" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }

  if (index === 1) {
    // Vernier caliper + red checkmark badge
    return (
      <svg viewBox="0 0 76 64" width="70" height="58" fill="none" aria-hidden="true">
        <g transform="rotate(-38 38 30)">
          <rect x="29" y="6" width="12" height="44" rx="2" stroke="#0a1e44" strokeWidth="2.6" fill="#fff" />
          <path d="M29 14H15l4-6h10M29 24H15l4 5h10" stroke="#0a1e44" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M41 14h10l-3 5h-7M41 26h9l-3 4h-6" stroke="#0a1e44" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M35 32v14M38 35h-3M38 40h-3" stroke="#0a1e44" strokeWidth="1.9" strokeLinecap="round" />
        </g>
        <circle cx="44" cy="44" r="10.5" fill="#fff" stroke="#b91c1c" strokeWidth="2.7" />
        <path
          d="M39.5 44.2l3.1 3.1 6-6.2"
          stroke="#b91c1c"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (index === 2) {
    // Document + red Rupee symbol
    return (
      <svg viewBox="0 0 72 64" width="66" height="58" fill="none" aria-hidden="true">
        <path
          d="M18 9a3 3 0 0 1 3-3h20l12 12v35a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V9Z"
          stroke="#0a1e44"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M41 6v12h12" stroke="#0a1e44" strokeWidth="2.6" strokeLinejoin="round" />
        <path
          d="M28.5 22h14M28.5 27.5h14M28.5 22c5.2 0 7.8 2.2 7.8 5.5s-2.6 5.5-7.8 5.5l8.8 9"
          stroke="#b91c1c"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M26 48h19" stroke="#0a1e44" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }

  // Delivery truck + red speed lines
  return (
    <svg viewBox="0 0 88 64" width="80" height="58" fill="none" aria-hidden="true">
      <path d="M8 22h14M4 30h16M10 38h10" stroke="#b91c1c" strokeWidth="2.8" strokeLinecap="round" />
      <rect x="24" y="13" width="32" height="30" rx="3" stroke="#0a1e44" strokeWidth="2.8" fill="#fff" />
      <path
        d="M56 23h12.5l8.5 9.5V43H56V23Z"
        stroke="#0a1e44"
        strokeWidth="2.8"
        strokeLinejoin="round"
        fill="#fff"
      />
      <path d="M56 32.5h20.5" stroke="#0a1e44" strokeWidth="2.2" />
      <circle cx="36" cy="45" r="5.5" fill="#fff" stroke="#0a1e44" strokeWidth="2.8" />
      <circle cx="66" cy="45" r="5.5" fill="#fff" stroke="#0a1e44" strokeWidth="2.8" />
    </svg>
  )
}

export function ProcessSection({
  steps,
}: {
  steps?: { title?: string | null; text?: string | null }[]
}) {
  const sectionRef = useRef<HTMLElement>(null)

  const items = DEFAULT_STEPS.map((def, i) => ({
    ...def,
    title: steps?.[i]?.title || def.title,
    text: steps?.[i]?.text || def.text,
  }))

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)

    const mm = gsap.matchMedia(el)
    const once = (trigger: Element | string, start = 'top 86%') => ({ trigger, start, once: true })

    gsap.from('[data-proc-head]', { y: 40, opacity: 0, duration: 0.95, ease: 'power3.out', stagger: 0.1, clearProps: 'transform,opacity', scrollTrigger: once(el, 'top 78%') })
    gsap.from('[data-proc-rule]', { scaleX: 0, transformOrigin: 'left center', duration: 1, ease: 'power4.inOut', scrollTrigger: once(el, 'top 78%') })

    // Wide screens: the pipe is laid as the visitor scrolls, and each step lights up when the pipe reaches it
    mm.add('(min-width: 901px)', () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-pipe-stage]', start: 'top 82%', end: 'top 34%', scrub: 0.7 } })
      tl.fromTo('[data-steel-pipe]', { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 4, ease: 'none' }, 0)
      gsap.utils.toArray<HTMLElement>('[data-proc-step]').forEach((step, i) => {
        const at = i + 0.25
        tl.fromTo(step.querySelector('[data-proc-node]'), { scale: 0, transition: 'none' }, { scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, at)
          .fromTo(step.querySelector('[data-proc-ico]'), { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, at)
          .fromTo(step.querySelector('[data-proc-copy]'), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, at + 0.1)
        const arrow = step.querySelector('[data-proc-arrow]')
        if (arrow) tl.fromTo(arrow, { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4 }, at + 0.45)
      })
    })

    // Phones: every step arrives by itself when it is reached
    mm.add('(max-width: 900px)', () => {
      gsap.utils.toArray<HTMLElement>('[data-proc-step]').forEach((step) => {
        // The number grows in place; sliding it up would carry it across the heading
        gsap
          .timeline({ scrollTrigger: once(step) })
          .from(step.querySelector('[data-proc-ico]'), { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
          .from(step.querySelector('[data-proc-node]'), { scale: 0.4, opacity: 0, duration: 0.7, ease: 'back.out(1.8)', clearProps: 'transform,opacity' }, 0.1)
          .from(step.querySelector('[data-proc-copy]'), { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.2)
      })
    })

    gsap.from('[data-proc-cta]', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once('[data-proc-cta]', 'top 95%') })

    return () => mm.revert()
  }, [])

  return (
    <section ref={sectionRef} className={styles.procSec} aria-labelledby="process-title">
      <div className={`wrap ${styles.procWrap}`}>
        {/* Header Row */}
        <div className={styles.procTop}>
          <div className={styles.procTitleBox}>
            <h2 id="process-title" data-proc-head="" className={styles.procTitle}>
              How We <span className={styles.procAccent}>Work</span>
            </h2>
            <span data-proc-rule="" className={styles.procRule} aria-hidden="true" />
          </div>
          <p data-proc-head="" className={styles.procLead}>
            Simple, transparent ordering from enquiry to dispatch.
          </p>
        </div>

        {/* 4 Steps Mounted on a Realistic 3D Brushed Stainless Steel Pipe */}
        <div className={styles.pipeStage} data-pipe-stage="">
          {/* Photorealistic 3D brushed steel pipe */}
          <div data-steel-pipe="" className={styles.steelPipeWrap} aria-hidden="true">
            <span className={styles.steelPipeShadow} />
            <div className={styles.steelPipe}>
              <span className={styles.steelPipeTexture} />
              <span className={styles.steelPipeGlint} />
              <span className={styles.steelPipeCapLeft} />
              <span className={styles.steelPipeCapRight} />
            </div>
          </div>

          <ol className={styles.procGrid}>
            {items.map((st, idx) => (
              <li key={st.num} className={styles.procStep} data-proc-step="">
                <div data-proc-ico="" className={styles.procIconSlot}>
                  <StepIllustration index={idx} />
                </div>

                <div className={styles.procNodeRow}>
                  <span
                    data-proc-node=""
                    className={`${styles.procMedallion} ${
                      st.tone === 'red' ? styles.procMedallionRed : styles.procMedallionNavy
                    }`}
                  >
                    <span className={styles.procMedallionInner}>{st.num}</span>
                  </span>

                  {idx < items.length - 1 ? (
                    <span data-proc-arrow="" className={styles.procPipeArrow} aria-hidden="true">
                      <svg viewBox="0 0 24 16" width="22" height="15" fill="none">
                        <path
                          d="M2 8h18m0 0-5.5-5.5M20 8l-5.5 5.5"
                          stroke="#b91c1c"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  ) : null}
                </div>

                <div data-proc-copy="" className={styles.procCopy}>
                  <h3 className={styles.procStepTitle}>{st.title}</h3>
                  <p className={styles.procStepText}>{st.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Bottom Centered CTA Button */}
        <div className={styles.procBtnWrap} data-proc-cta="">
          <Link href="/contact" className={`btn ${styles.procBtn}`} data-gsap-btn>
            <span>Request a Quote</span>
            <Icon name="arrow" size={18} strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </section>
  )
}
