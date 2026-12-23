'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useReducedMotion } from './useReducedMotion'
import styles from './home.module.css'

export type VideoSource = { src: string; type: string; media?: string }

/**
 * Background video for the home page hero. It is muted and has no meaning of its own, so it is hidden from
 * screen readers. Those who asked for less motion, or who turned on data saver, see the still picture instead.
 * The picture is there first; the video file is fetched only after the page itself has finished loading.
 * The browser plays the first source whose media query matches the screen.
 */
export function HeroVideo({ sources, poster, builtIn }: { sources: VideoSource[]; poster: string | null; builtIn?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()
  const [saveData, setSaveData] = useState(false)
  const [pageReady, setPageReady] = useState(false)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection
    setSaveData(Boolean(c?.saveData))
    const ready = () => setPageReady(true)
    if (document.readyState === 'complete') ready()
    else window.addEventListener('load', ready, { once: true })
    return () => window.removeEventListener('load', ready)
  }, [])

  const calm = reduced || saveData

  useEffect(() => {
    const apply = () => {
      const v = ref.current
      if (!v) return
      if (calm || document.hidden) v.pause()
      else if (pageReady) v.play().catch(() => {}) // autoplay refused: the still picture stays
    }
    apply()
    // Stop while the tab is hidden to save battery
    document.addEventListener('visibilitychange', apply)
    return () => document.removeEventListener('visibilitychange', apply)
  }, [calm, pageReady])

  return (
    <div className={`${styles.heroVideo} ${builtIn ? styles.heroVideoBuiltIn : ''}`} data-hero-media="" aria-hidden="true">
      {poster ? <Image src={poster} alt="" fill priority fetchPriority="high" sizes="100vw" quality={85} className={styles.heroPoster} /> : null}
      <video
        ref={ref}
        className={`${styles.heroVideoEl} ${shown ? styles.heroVideoOn : ''}`}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        tabIndex={-1}
        onPlaying={() => setShown(true)}
      >
        {sources.map((s) => <source key={s.src} src={s.src} type={s.type} media={s.media} />)}
      </video>
      <div className={styles.heroVideoShade} />
    </div>
  )
}
