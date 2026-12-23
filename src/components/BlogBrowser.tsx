'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Pic } from './Pic'
import { Icon } from './Icon'
import type { BlogView } from '@/lib/types'
import styles from './blogs.module.css'

export function BlogBrowser({ posts, draftsShown }: { posts: BlogView[]; draftsShown: boolean }) {
  const cats = Array.from(new Set(posts.map((p) => p.category)))
  const [cat, setCat] = useState('All')
  const [flip, setFlip] = useState(0)
  const list = posts.filter((p) => cat === 'All' || p.category === cat)
  const ab = flip % 2 ? 'B' : 'A'
  return (
    <div className={styles.list}>
      <div className="chips-row chips-scroll" role="group" aria-label="Filter articles by topic">
        {['All', ...cats].map((c) => (
          <button key={c} type="button" className="chip press" aria-pressed={cat === c} onClick={() => { if (c !== cat) { setCat(c); setFlip((f) => f + 1) } }}>
            {c}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{list.length} {list.length === 1 ? 'article' : 'articles'}</p>
      <div className={styles.grid}>
        {list.map((b, i) => (
          <div key={b.slug} className={`${styles.wrap1} ${flip ? `swap${ab}` : ''}`} style={flip ? { animationDelay: `${i * 0.08}s` } : undefined}>
            <Link href={`/blogs/${b.slug}`} className={`card ${styles.bcard}`}>
              <span className={`zoom ${styles.bpic}`}><Pic pic={b.image} alt="" sizes="(max-width: 640px) 100vw, 380px" /></span>
              <span className={styles.bbody}>
                <span className={styles.bcat}>{b.category}{draftsShown && b.status !== 'published' ? ' · draft' : ''}</span>
                <h2>{b.title}</h2>
                <p>{b.summary}</p>
                <span className="go">Read article <Icon name="arrow" /></span>
              </span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
