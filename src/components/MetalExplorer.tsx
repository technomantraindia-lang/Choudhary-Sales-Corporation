'use client'

import React, { useRef, useState } from 'react'
import Link from 'next/link'
import { Pic } from './Pic'
import { Btn } from './Btn'
import type { Pic as PicType } from '@/lib/types'
import styles from './home.module.css'

export type MetalTab = { label: string; title: string; text: string; image: PicType | null; seeAllHref: string; forms: { label: string; href: string }[] }

export function MetalExplorer({ tabs }: { tabs: MetalTab[] }) {
  const [m, setM] = useState(0)
  const [flip, setFlip] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const t = tabs[m]
  if (!t) return null

  const pick = (idx: number, focus = false) => {
    if (idx === m) return
    setM(idx)
    setFlip((f) => f + 1)
    if (focus) refs.current[idx]?.focus()
  }
  const onKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); pick((idx + 1) % tabs.length, true) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); pick((idx + tabs.length - 1) % tabs.length, true) }
    if (e.key === 'Home') { e.preventDefault(); pick(0, true) }
    if (e.key === 'End') { e.preventDefault(); pick(tabs.length - 1, true) }
  }
  const ab = flip % 2 ? 'B' : 'A'

  return (
    <>
      <div className={`${styles.tabs} chips-scroll`} role="tablist" aria-label="Metal families">
        {tabs.map((x, idx) => (
          <button
            key={x.label}
            ref={(el) => { refs.current[idx] = el }}
            type="button"
            role="tab"
            id={`metal-tab-${idx}`}
            aria-selected={idx === m}
            aria-controls="metal-panel"
            tabIndex={idx === m ? 0 : -1}
            className={`press ${styles.tab} ${idx === m ? styles.tabOn : ''}`}
            onClick={() => pick(idx)}
            onKeyDown={(e) => onKey(e, idx)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className={styles.explore} id="metal-panel" role="tabpanel" aria-labelledby={`metal-tab-${m}`}>
        <div className={styles.exploreImg}>
          <div key={`img-${m}`} className={flip ? `wipe${ab}` : undefined} style={{ position: 'absolute', inset: 0 }}>
            <Pic pic={t.image} alt={t.title} sizes="(max-width: 900px) 100vw, 600px" />
          </div>
        </div>
        <div className={styles.exploreBody}>
          <div key={`body-${m}`} className={`${styles.exploreCopy} ${flip ? `swap${ab}` : ''}`}>
            <h3>{t.title}</h3>
            <p>{t.text}</p>
            <div className={styles.forms}>
              {t.forms.map((f) => (
                <Link key={f.label + f.href} href={f.href} className={`press ${styles.form}`}>
                  {f.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <Btn href={t.seeAllHref} variant="navy">
              See these products
            </Btn>
          </div>
        </div>
      </div>
    </>
  )
}
