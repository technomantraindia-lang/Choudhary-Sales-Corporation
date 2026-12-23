'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import type Lenis from 'lenis'
import { setupScrollEffects } from './scrollEffects'

const BUTTON_SELECTOR = 'a.btn, button.btn, button.chip, .circle-btn, button.press, [data-gsap-btn]'
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth wheel scrolling, for a mouse or trackpad. Touch screens keep their own scrolling and never download it. */
function startSmoothScroll(LenisClass: typeof Lenis) {
  const lenis = new LenisClass({ lerp: 0.1, allowNestedScroll: true })
  const raf = (t: number) => lenis.raf(t * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  // The mobile menu and the quick view lock the page by adding a class to <body>
  const sync = () => (document.body.classList.contains('lock') ? lenis.stop() : lenis.start())
  const mo = new MutationObserver(sync)
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] })

  return {
    /** End any movement still in progress. Otherwise it would carry on into the new page. */
    halt: () => lenis.stop(),
    /** Continue from where the browser put the new page. */
    settle: () => {
      if (!document.body.classList.contains('lock')) lenis.start()
    },
    destroy: () => {
      mo.disconnect()
      gsap.ticker.remove(raf)
      lenis.destroy()
    },
  }
}

/** Hover lift, slight magnetic pull and press feedback for every button, also those added later. */
function startButtonEffects() {
  // Some buttons are centred with a CSS transform. Movement is added to that resting place, never in its stead.
  const rest = new WeakMap<HTMLElement, { x: number; y: number }>()
  const hovered = new WeakSet<HTMLElement>()

  const getBtn = (t: EventTarget | null) => {
    const el = t instanceof Element ? t.closest<HTMLElement>(BUTTON_SELECTOR) : null
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return null
    // Still arriving with a scroll effect: a hover would cut that short and leave the card half visible
    return el.style.opacity !== '' && Number(el.style.opacity) < 1 ? null : el
  }
  const base = (el: HTMLElement) => {
    let b = rest.get(el)
    if (!b) {
      b = { x: Number(gsap.getProperty(el, 'x')) || 0, y: Number(gsap.getProperty(el, 'y')) || 0 }
      rest.set(el, b)
    }
    return b
  }
  const inside = (e: PointerEvent, el: HTMLElement) => e.relatedTarget instanceof Node && el.contains(e.relatedTarget)

  const over = (e: PointerEvent) => {
    const el = getBtn(e.target)
    if (e.pointerType !== 'mouse' || !el || inside(e, el) || hovered.has(el)) return
    hovered.add(el)
    const b = base(el)
    gsap.to(el, { y: b.y - 2.5, scale: 1.025, duration: 0.28, ease: 'power2.out', overwrite: 'auto' })
  }
  const move = (e: PointerEvent) => {
    const el = getBtn(e.target)
    if (e.pointerType !== 'mouse' || !el || !hovered.has(el)) return
    const b = base(el)
    const r = el.getBoundingClientRect()
    gsap.to(el, {
      x: b.x + ((e.clientX - r.left) / r.width - 0.5) * 6,
      y: b.y - 2.5 + ((e.clientY - r.top) / r.height - 0.5) * 4,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }
  const release = (el: HTMLElement) => {
    const b = base(el)
    hovered.delete(el)
    gsap.to(el, {
      x: b.x, y: b.y, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.6)', overwrite: true, clearProps: 'transform',
      onComplete: () => { rest.delete(el) },
    })
  }
  const out = (e: PointerEvent) => {
    const el = getBtn(e.target)
    if (el && !inside(e, el) && rest.has(el)) release(el)
  }
  const down = (e: PointerEvent) => {
    const el = getBtn(e.target)
    if (!el) return
    base(el)
    gsap.to(el, { scale: 0.95, duration: 0.12, ease: 'power2.out', overwrite: 'auto' })
  }
  const up = (e: PointerEvent) => {
    const el = getBtn(e.target)
    if (!el || !rest.has(el)) return
    if (hovered.has(el)) gsap.to(el, { scale: 1.025, duration: 0.4, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' })
    else release(el)
  }

  const events: [string, (e: PointerEvent) => void][] = [
    ['pointerover', over], ['pointermove', move], ['pointerout', out], ['pointerdown', down], ['pointerup', up], ['pointercancel', up],
  ]
  events.forEach(([n, f]) => document.addEventListener(n, f as EventListener, { passive: true }))
  return () => events.forEach(([n, f]) => document.removeEventListener(n, f as EventListener))
}

/**
 * Motion for the whole site: smooth scrolling, scroll effects (see scrollEffects.ts), button feedback and
 * the steel-to-copper progress pipe. Visitors who ask for reduced motion get none of it, only the content.
 */
export function GsapAnimator() {
  const pathname = usePathname()
  const barRef = useRef<HTMLDivElement>(null)
  const copperRef = useRef<HTMLSpanElement>(null)
  const smooth = useRef<ReturnType<typeof startSmoothScroll> | null>(null)

  useEffect(() => {
    if (reducedMotion()) return
    gsap.registerPlugin(ScrollTrigger)
    let gone = false
    if (window.matchMedia('(any-pointer: fine)').matches) {
      import('lenis').then((m) => {
        if (!gone) smooth.current = startSmoothScroll(m.default)
      }).catch(() => {}) // without it the page simply scrolls the normal way
    }
    const stopButtons = startButtonEffects()
    return () => {
      gone = true
      stopButtons()
      smooth.current?.destroy()
      smooth.current = null
    }
  }, [])

  // Before the first paint of each page, so nothing is seen and then hidden again
  useLayoutEffect(() => {
    if (reducedMotion()) return
    smooth.current?.halt()
    gsap.registerPlugin(ScrollTrigger, SplitText)
    document.documentElement.classList.add('gsap-ready')

    const ctx = gsap.context((self) => {
      const page = { trigger: document.documentElement, start: 'top top', end: 'max' }
      gsap.fromTo(barRef.current, { xPercent: -100 }, { xPercent: 0, ease: 'none', scrollTrigger: { ...page, scrub: 0.15 } })
      gsap.fromTo(copperRef.current, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { ...page, scrub: 0.25 } })
      return setupScrollEffects(self)
    })

    // Pinned sections register after this, and they push everything below them down.
    // Sorting by position first makes the later start points correct.
    const measure = () => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    }
    const frame = requestAnimationFrame(() => {
      smooth.current?.settle()
      measure()
    })

    // Filters and tabs change the height of the page
    const main = document.getElementById('main')
    let height = main?.offsetHeight || 0
    let timer = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const now = main?.offsetHeight || 0
        if (Math.abs(now - height) < 8) return
        height = now
        measure()
      }, 180)
    })
    if (main) ro.observe(main)

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      ro.disconnect()
      ctx.revert()
    }
  }, [pathname])

  return (
    <div className="gsap-pipe-track" aria-hidden="true">
      <div ref={barRef} className="gsap-scroll-bar">
        <span className="gsap-pipe-steel" />
        <span ref={copperRef} className="gsap-pipe-copper" />
        <span className="gsap-pipe-glint" />
        <span className="gsap-pipe-cap" />
      </div>
    </div>
  )
}
