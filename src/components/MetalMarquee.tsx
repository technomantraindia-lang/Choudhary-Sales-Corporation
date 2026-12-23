'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './home.module.css'

const METALS = ['Aluminium', 'Stainless Steel', 'Mild Steel', 'Alloy Steel', 'Copper', 'Brass']

/** Large outlined metal names. They drift slowly, and speed up and change direction with the scroll. */
export function MetalMarquee() {
  const boxRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = boxRef.current
    const track = trackRef.current
    if (!box || !track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.registerPlugin(ScrollTrigger)

    const loop = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: 38, ease: 'none', repeat: -1, paused: true })
    loop.totalTime(38 * 50) // room to run backwards
    let dir = 1
    const st = ScrollTrigger.create({
      trigger: box,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        const v = self.getVelocity()
        if (Math.abs(v) > 20) dir = v < 0 ? -1 : 1
        gsap.killTweensOf(loop, 'timeScale')
        loop.timeScale(dir * (1 + Math.min(6, Math.abs(v) / 260)))
        gsap.to(loop, { timeScale: dir, duration: 1.1, ease: 'power2.out' })
      },
    })
    const hold = () => gsap.to(loop, { timeScale: 0, duration: 0.4, overwrite: true })
    const go = () => gsap.to(loop, { timeScale: dir, duration: 0.6, overwrite: true })
    box.addEventListener('pointerenter', hold)
    box.addEventListener('pointerleave', go)
    return () => {
      box.removeEventListener('pointerenter', hold)
      box.removeEventListener('pointerleave', go)
      gsap.killTweensOf(loop)
      st.kill()
      loop.kill()
    }
  }, [])

  return (
    <div ref={boxRef} className={styles.bigMarq} aria-hidden="true">
      <div ref={trackRef} className={styles.bigMarqTrack}>
        {[0, 1].map((half) => (
          <div key={half} className={styles.bigMarqHalf}>
            {METALS.map((m) => (
              <span key={m} className={styles.bigMarqWord}>{m}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
