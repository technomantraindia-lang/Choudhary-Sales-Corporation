'use client'

import { useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Icon } from './Icon'
import { clipPath, svgPath, type ProfileName } from './industryProfiles'
import type { SceneState } from './industryScene'
import styles from './industriesSection.module.css'

type Industry = { name: string; text: string; href: string; image: string; profile: ProfileName }

const INDUSTRIES: Industry[] = [
  {
    name: 'Engineering',
    text: 'Round bars, hex bars, flat bars and plates for CNC machining, tooling, jigs and fixtures.',
    href: '/products?metal=aluminium',
    image: '/industries/engineering.jpg',
    profile: 'hex',
  },
  {
    name: 'Automotive',
    text: 'Aluminium sheets, stainless tubes and brass rods for automotive and EV sub-assemblies.',
    href: '/products?metal=stainless-steel',
    image: '/products/coils-strips.jpg',
    profile: 'ring',
  },
  {
    name: 'Fabrication',
    text: 'Plates, angles, channels, square bars and coils for frames, enclosures and industrial sheds.',
    href: '/products?metal=mild-alloy-steel',
    image: '/industries/fabrication.jpg',
    profile: 'slotted',
  },
  {
    name: 'Industrial Machinery',
    text: 'Alloy steel shafts, seamless pipes and forged blocks for continuous plant operations.',
    href: '/products',
    image: '/products/alloy-steel-3d.jpg',
    profile: 'gear',
  },
]

const STAGED = '(min-width: 960px) and (min-height: 560px)'

/** Can this browser draw the bar? Pages opened from a folder (the HTML export) cannot: file:// pictures are not allowed in WebGL. */
function canStage() {
  if (window.location.protocol === 'file:') return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    // Drawn by the processor instead of a graphics card it would stutter, so such computers get the cards too
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const card = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|softpipe|basic render/i.test(card)
  } catch {
    return false
  }
}

/**
 * "One bar, four industries." On a wide screen the section holds still while the visitor scrolls: a steel bar
 * rolls in, a saw cuts a piece from it for each industry, and the bar takes on a new cross-section every time.
 * The four pieces end up in a row as links. Phones, and browsers without WebGL, get the same four pieces as
 * pictures cut to shape. That plain version is what the page starts with, and it needs no script at all.
 */
export function IndustriesSection() {
  const sectionRef = useRef<HTMLElement>(null)

  // Pinning puts the section inside an extra box. It must be taken out before React removes the page,
  // and only the clean-up of a layout effect runs that early. With useEffect, leaving the page fails.
  useLayoutEffect(() => {
    const el = sectionRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.registerPlugin(ScrollTrigger)
    const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-ind-${name}]`, el)
    const mm = gsap.matchMedia()

    // The plain version: every piece rolls in like a cut blank, while its picture stays upright
    const rollIn = () => {
      all('item').forEach((item, i) => {
        const side = i % 2 ? 1 : -1
        const st = { trigger: item, start: 'top 96%', end: 'top 52%', scrub: 0.6 }
        gsap.fromTo(item.querySelector('[data-ind-roll]'), { rotation: side * 200, xPercent: side * 70 }, { rotation: 0, xPercent: 0, ease: 'power1.out', scrollTrigger: st })
        gsap.fromTo(item.querySelector('[data-ind-still]'), { rotation: side * -200 }, { rotation: 0, ease: 'power1.out', scrollTrigger: st })
        gsap.from(item.querySelector('[data-ind-copy]'), {
          y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: item, start: 'top 82%', once: true },
        })
      })
    }

    mm.add(STAGED, () => {
      if (!canStage()) return rollIn()
      el.dataset.stage = 'on'

      const host = all('canvas')[0]
      const caps = all('cap'), items = all('item'), copies = all('copy')
      const last = INDUSTRIES.length - 1
      const zeros = () => INDUSTRIES.map(() => 0)
      const S: SceneState = { enter: 0, cut: zeros(), fly: zeros(), form: zeros(), lift: zeros(), exit: 0, row: 0 }

      gsap.set(caps.slice(1), { autoAlpha: 0 })
      gsap.set(copies, { opacity: 0, y: 26 })

      gsap.to(S, { enter: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top top', scrub: 0.5 } })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=3800',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: ({ progress }) => {
            // The lamps go out when the saw starts. A switch, not a fade tied to the scroll, so the text is always readable.
            el.dataset.lights = progress > 0.015 ? 'off' : 'on'
            el.dataset.done = progress > 0.93 ? 'yes' : 'no'
          },
        },
      })
      const lines = (i: number) => Array.from(caps[i].children)
      INDUSTRIES.forEach((_, i) => {
        const at = 0.3 + i * 1.9
        tl.to(S.cut, { [i]: 1, duration: 0.8 }, at)
          .to(S.lift, { [i]: 1, duration: 0.4, ease: 'power2.in' }, at + 0.8)
          .to(S.fly, { [i]: 1, duration: 0.85, ease: 'power2.inOut' }, at + 0.78)
          .to(lines(i), { y: -30, opacity: 0, duration: 0.25, stagger: 0.04, ease: 'power2.in' }, at + 0.85)
          .set(caps[i], { autoAlpha: 0 }, at + 1.2)
        if (i === last) return
        tl.to(S.form, { [i + 1]: 1, duration: 0.75, ease: 'power2.inOut' }, at + 1)
          .set(caps[i + 1], { autoAlpha: 1 }, at + 1.2)
          .fromTo(lines(i + 1), { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: 'power2.out' }, at + 1.2)
      })
      const end = 0.3 + last * 1.9 + 1.2
      tl.to(S, { exit: 1, duration: 0.9 }, end)
        .to(all('dock'), { opacity: 0, duration: 0.3 }, end + 0.3)
        .to(S, { row: 1, duration: 1.1 }, end + 0.35)
        .to(copies, { opacity: 1, y: 0, duration: 0.45, stagger: 0.12, ease: 'power2.out' }, end + 0.95)
        .to({}, { duration: 0.5 })

      /* The 3D picture is fetched when the section comes near, and drawn only while it is on the screen */
      let gone = false
      let onScreen = false
      let active = -1
      let scene: Awaited<ReturnType<typeof import('./industryScene').createIndustryScene>> | null = null
      const tick = (time: number, ms: number) => {
        if (scene && onScreen) scene.render(time, Math.min(ms / 1000, 0.05))
      }
      const measure = () => scene?.measure()
      const load = async () => {
        try {
          const images = gsap.utils.toArray<HTMLImageElement>('[data-ind-slot] img', el)
          images.forEach((img) => { img.loading = 'eager' })
          const { createIndustryScene } = await import('./industryScene')
          const made = await createIndustryScene({
            host, images, state: S,
            profiles: INDUSTRIES.map((i) => i.profile),
            anchor: all('anchor')[0], docks: all('mark'), slots: all('slot'),
            active: () => active,
          })
          if (gone) return made.dispose()
          scene = made
          el.dataset.scene = 'on'
          made.onLost(plain)
        } catch {
          if (gone) return
          // Not possible in this browser after all: back to the ordinary cards, without the long pinned scroll
          mm.revert()
          ScrollTrigger.refresh()
        }
      }
      // The graphics card gave up halfway: the pieces in the finished row become ordinary pictures
      const plain = () => {
        scene?.dispose()
        scene = null
        delete el.dataset.scene
      }

      const near = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        load()
      }, { rootMargin: '150% 0px' })
      near.observe(el)
      const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting })
      seen.observe(el)

      const move = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') scene?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
      }
      const over = (e: Event) => { active = items.findIndex((i) => i.contains(e.target as Node)) }
      const none = () => { active = -1 }
      // With the Tab key the visitor goes straight to the finished row
      const focus = (e: FocusEvent) => {
        over(e)
        const st = tl.scrollTrigger
        if (active >= 0 && st && st.progress < 0.96 && (e.target as Element).matches(':focus-visible')) window.scrollTo({ top: st.end - 4, behavior: 'instant' })
      }
      el.addEventListener('pointermove', move, { passive: true })
      el.addEventListener('pointerover', over)
      el.addEventListener('pointerleave', none)
      el.addEventListener('focusin', focus)
      el.addEventListener('focusout', none)
      ScrollTrigger.addEventListener('refresh', measure)
      gsap.ticker.add(tick)

      return () => {
        gone = true
        gsap.ticker.remove(tick)
        ScrollTrigger.removeEventListener('refresh', measure)
        near.disconnect()
        seen.disconnect()
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerover', over)
        el.removeEventListener('pointerleave', none)
        el.removeEventListener('focusin', focus)
        el.removeEventListener('focusout', none)
        plain()
        for (const k of ['stage', 'lights', 'done']) delete el.dataset[k]
      }
    })

    // Phones and tablets
    mm.add(`not all and ${STAGED}`, rollIn)

    return () => mm.revert()
  }, [])

  return (
    <section ref={sectionRef} className={styles.sec} aria-labelledby="industries-title">
      <div className={styles.canvas} data-ind-canvas="" aria-hidden="true" />
      <div className={`wrap ${styles.in}`}>
        <div className={styles.head}>
          <h2 id="industries-title" data-split="" className={styles.title}>
            Industries We <span className={styles.accent}>Serve</span>
          </h2>
          <p className={styles.lead}>Metal solutions for manufacturing and engineering applications.</p>
        </div>

        {/* Shown one after another while the saw is working. The list below says the same to screen readers. */}
        <div className={styles.show} aria-hidden="true">
          <div className={styles.caps}>
            {INDUSTRIES.map((it) => (
              <div key={it.name} className={styles.cap} data-ind-cap="">
                <p className={styles.capName}>{it.name}</p>
                <p className={styles.capText}>{it.text}</p>
                <p><Link href={it.href} tabIndex={-1} className={styles.capLink}>View products <Icon name="arrow" size={18} /></Link></p>
              </div>
            ))}
          </div>
          <div className={styles.dock} data-ind-dock="">
            {INDUSTRIES.map((it) => (
              <svg key={it.name} data-ind-mark="" className={styles.mark} viewBox="-1.1 -1.1 2.2 2.2">
                <path d={svgPath(it.profile)} vectorEffect="non-scaling-stroke" />
              </svg>
            ))}
          </div>
          <span className={styles.anchor} data-ind-anchor="" />
        </div>

        <ul className={styles.row}>
          {INDUSTRIES.map((it) => (
            <li key={it.name} data-ind-item="">
              <Link href={it.href} className={styles.item}>
                <span className={styles.slot} data-ind-slot="" aria-hidden="true">
                  <span className={styles.metal} data-ind-roll="" style={{ clipPath: clipPath(it.profile) }}>
                    <span className={styles.photo} style={{ clipPath: clipPath(it.profile) }}>
                      <span className={styles.still} data-ind-still="">
                        <Image src={it.image} alt="" fill sizes="860px" quality={90} className={styles.img} />
                      </span>
                    </span>
                  </span>
                </span>
                <span className={styles.copy} data-ind-copy="">
                  <span className={styles.name}>{it.name} <Icon name="arrow" size={20} className={styles.go} /></span>
                  <span className={styles.text}>{it.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
