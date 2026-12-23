'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import gsap from 'gsap'
import { Pic } from './Pic'
import { Icon } from './Icon'
import { Btn } from './Btn'
import { ProductCardGallery, buildProductGallery } from './ProductCardGallery'
import { filterProducts } from '@/lib/filter'
import { revealOnScroll } from './scrollEffects'
import { enquiryHref } from '@/lib/enquiryLink'
import type { ProductCardView } from '@/lib/types'
import styles from './products.module.css'

type Cat = { slug: string; name: string; count: number }
type SortMode = 'relevance' | 'name-asc' | 'name-desc' | 'grades-desc' | 'category'

const keyOf = (p: ProductCardView) => `${p.categorySlug}/${p.slug}`

function QuickViewGallery({ product }: { product: ProductCardView }) {
  const images = useMemo(() => buildProductGallery(product), [product])
  const [active, setActive] = useState(0)

  useEffect(() => {
    setActive(0)
  }, [product.slug, product.categorySlug])

  useEffect(() => {
    if (images.length <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % images.length)
    }, 3600)
    return () => window.clearInterval(id)
  }, [images.length])

  const goSlide = (delta: number) => setActive((prev) => (prev + delta + images.length) % images.length)

  return (
    <div className={styles.dialogPic}>
      {images.map((pic, i) => (
        <div
          key={`${pic.src}-${i}`}
          className={`${styles.qvSlide} ${i === active ? styles.qvSlideActive : ''}`}
          aria-hidden={i !== active}
        >
          <Pic pic={pic} sizes="(max-width: 640px) 100vw, 520px" alt={pic.alt || product.name} />
        </div>
      ))}
      {images.length > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.qvArrow} ${styles.qvArrowPrev}`}
            data-gsap-btn
            aria-label="Previous product image"
            onClick={() => goSlide(-1)}
          >
            <Icon name="back" size={18} />
          </button>
          <button
            type="button"
            className={`${styles.qvArrow} ${styles.qvArrowNext}`}
            data-gsap-btn
            aria-label="Next product image"
            onClick={() => goSlide(1)}
          >
            <Icon name="arrow" size={18} />
          </button>
          <div className={styles.qvThumbs} role="tablist" aria-label="Product gallery thumbnails">
            {images.map((pic, i) => (
              <button
                key={`thumb-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`View image ${i + 1}`}
                className={`${styles.qvThumb} ${i === active ? styles.qvThumbActive : ''}`}
                onClick={() => setActive(i)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pic.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

export function ProductsBrowser({ products, categories }: { products: ProductCardView[]; categories: Cat[] }) {
  const sp = useSearchParams()
  const validSlugs = new Set(categories.map((c) => c.slug))
  const search = sp.toString()
  const metalOf = (s: string) => {
    const m = new URLSearchParams(s).get('metal') || 'all'
    return validSlugs.has(m) ? m : 'all'
  }
  // The filter and the text live here and the address follows them. The address arrives a moment late,
  // so reading them back from it would lose a fast click or a fast key press.
  const [metal, setMetal] = useState(() => metalOf(search))
  const [q, setQ] = useState(() => sp.get('q') || '')
  const written = useRef<string[]>([])
  const [sort, setSort] = useState<SortMode>('relevance')
  const [filterTick, setFilterTick] = useState(0)
  const [qv, setQv] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dialogBoxRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLElement | null>(null)

  // Follow changes that came from outside: Back, Forward, or a menu link to another metal
  useEffect(() => {
    const own = written.current
    if (own.length) {
      if (own[own.length - 1] === search) written.current = []
      if (own.includes(search)) return
      written.current = []
    }
    setMetal(metalOf(search))
    setQ(new URLSearchParams(search).get('q') || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new address may trigger this
  }, [search])

  const list = useMemo(() => {
    const filtered = filterProducts(products, metal, q)
    if (sort === 'relevance') return filtered
    const copy = [...filtered]
    if (sort === 'name-asc') copy.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'name-desc') copy.sort((a, b) => b.name.localeCompare(a.name))
    else if (sort === 'grades-desc') copy.sort((a, b) => b.grades.length - a.grades.length || a.name.localeCompare(b.name))
    else if (sort === 'category') copy.sort((a, b) => a.categoryName.localeCompare(b.categoryName) || a.name.localeCompare(b.name))
    return copy
  }, [products, metal, q, sort])

  const idx = qv ? list.findIndex((p) => keyOf(p) === qv) : -1
  const cur = idx >= 0 ? list[idx] : null

  const writeUrl = useCallback((m: string, text: string, mode: 'push' | 'replace') => {
    const params = new URLSearchParams()
    if (m !== 'all') params.set('metal', m)
    if (text.trim()) params.set('q', text)
    written.current.push(params.toString())
    const url = params.toString() ? `/products?${params.toString()}` : '/products'
    if (mode === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }, [])

  const pickMetal = (m: string) => {
    if (m === metal) return
    setQv(null)
    setMetal(m)
    setFilterTick((t) => t + 1)
    writeUrl(m, q, 'push')
  }

  const onSearch = (v: string) => {
    setQ(v)
    setQv(null)
    setFilterTick((t) => t + 1)
    writeUrl(metal, v, 'replace')
  }

  const onSortChange = (v: SortMode) => {
    setSort(v)
    setFilterTick((t) => t + 1)
  }

  const clear = () => {
    setMetal('all')
    setQ('')
    setSort('relevance')
    setQv(null)
    setFilterTick((t) => t + 1)
    writeUrl('all', '', 'push')
  }

  // Toolbar GSAP entrance choreography on mount
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      if (toolbarRef.current) {
        gsap.from(toolbarRef.current, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          delay: 0.15,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
      }
    })

    return () => ctx.revert()
  }, [])

  // GSAP stagger entrance for product cards on mount and whenever filter/search/sort changes
  useLayoutEffect(() => {
    if (!gridRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-pcard]')
    if (!cards.length) return

    const ctx = gsap.context((self) => {
      if (filterTick === 0) {
        // Cards already in view only rise: hiding them again would delay the first picture of the page
        const below = Array.from(cards).filter((c) => c.getBoundingClientRect().top > window.innerHeight)
        gsap.set(below, { opacity: 0 })
        return revealOnScroll(
          self,
          Array.from(cards),
          { y: 80, rotationX: -16, scale: 0.95, transformPerspective: 1000, transformOrigin: '50% 100%' },
          { y: 0, rotationX: 0, scale: 1, duration: 0.95, ease: 'power3.out' },
          0.09,
          94,
        )
      } else {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.48,
            ease: 'power3.out',
            stagger: { amount: 0.28, from: 'start' },
            clearProps: 'transform,opacity',
          },
        )
      }
    }, gridRef)

    return () => ctx.revert()
  }, [filterTick, list.length])

  // Native <dialog> open/close + GSAP entrance animation
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (cur && !d.open) {
      d.showModal()
      document.body.classList.add('lock')
      if (dialogBoxRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          dialogBoxRef.current,
          { opacity: 0, y: 28, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: 'power3.out', clearProps: 'transform,opacity' },
        )
      }
    } else if (!cur && d.open) {
      d.close()
    }
  }, [cur])

  useEffect(() => () => document.body.classList.remove('lock'), [])

  const closeQv = () => setQv(null)
  const go = (d: number) => {
    if (!list.length || idx < 0) return
    setQv(keyOf(list[(idx + d + list.length) % list.length]))
  }
  const onDialogClose = () => {
    document.body.classList.remove('lock')
    setQv(null)
    trigger.current?.focus()
  }

  const total = products.length

  return (
    <>
      {/* Filter pill bar + Search matching screenshot */}
      <div ref={toolbarRef} className={styles.toolbarWrap}>
        <div className={styles.toolbar}>
          <div className={styles.chipRow} role="group" aria-label="Filter by metal">
            <button
              type="button"
              className={`chip press ${styles.pillBtn}`}
              data-gsap-btn
              aria-pressed={metal === 'all'}
              onClick={() => pickMetal('all')}
            >
              All ({total})
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`chip press ${styles.pillBtn}`}
                data-gsap-btn
                aria-pressed={metal === c.slug}
                onClick={() => pickMetal(c.slug)}
              >
                {c.name} ({c.count})
              </button>
            ))}
          </div>

          <span className={styles.toolbarDivider} aria-hidden="true" />

          <div className={styles.searchWrap}>
            <Icon name="search" size={16} className={styles.searchIcon} />
            <input
              type="search"
              value={q}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search product or grade"
              aria-label="Search products or grade"
              autoComplete="off"
            />
            {q ? (
              <button
                type="button"
                className={styles.searchClear}
                data-gsap-btn
                aria-label="Clear search"
                onClick={() => onSearch('')}
              >
                <Icon name="close" size={14} />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Product count + Sort by bar matching screenshot */}
      <div className={styles.metaBar}>
        <div className={styles.metaLeft}>
          <p className={styles.count} aria-live="polite" role="status">
            <strong>{list.length}</strong> {list.length === 1 ? 'product' : 'products'}
            {metal !== 'all' ? ` in ${categories.find((c) => c.slug === metal)?.name || metal}` : ''}
          </p>
          {metal !== 'all' || q.trim() || sort !== 'relevance' ? (
            <button type="button" className={styles.resetLink} data-gsap-btn onClick={clear}>
              <Icon name="close" size={13} />
              Reset
            </button>
          ) : null}
        </div>

        <label className={styles.sortWrap}>
          <span className={styles.sortLabel}>Sort by</span>
          <div className={styles.sortSelectBox}>
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              className={styles.sortSelect}
              aria-label="Sort products"
            >
              <option value="relevance">Relevance</option>
              <option value="name-asc">Name: A–Z</option>
              <option value="name-desc">Name: Z–A</option>
              <option value="grades-desc">Most Grades</option>
              <option value="category">Category</option>
            </select>
            <svg className={styles.sortChevron} viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </label>
      </div>

      {/* 4-column responsive product grid */}
      {list.length === 0 ? (
        <div className={styles.empty}>
          <h2>No products match your search</h2>
          <p style={{ color: 'var(--muted)' }}>Try a different keyword, grade number, or reset filters to view all products.</p>
          <button type="button" className="btn btn-navy" data-gsap-btn onClick={clear}>
            <span>Show all products</span>
          </button>
        </div>
      ) : (
        <div ref={gridRef} className={styles.grid}>
          {list.map((p, i) => (
            <div key={keyOf(p)} className={styles.cardWrap} data-pcard>
              <article className={styles.pcard}>
                <ProductCardGallery
                  product={p}
                  index={i}
                  onQuickView={(btn) => {
                    trigger.current = btn
                    setQv(keyOf(p))
                  }}
                />

                <div className={styles.pbody}>
                  <div className={styles.phead}>
                    <span className={styles.cat}>
                      <span className={styles.catDot} aria-hidden="true" />
                      {p.categoryName}
                    </span>
                    <h2 className={styles.pname}>
                      <Link href={p.href} className={styles.pnameLink}>
                        {p.name}
                      </Link>
                    </h2>
                  </div>

                  {p.specs.length ? (
                    <dl className={styles.specs}>
                      {p.specs.slice(0, 3).map((s) => (
                        <div key={s.label}>
                          <dt>{s.label}</dt>
                          <dd>{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}

                  {p.grades.length ? (
                    <div className={styles.grades}>
                      <span className={styles.gradesLabel}>Grades</span>
                      <div className={styles.gradeList}>
                        {p.grades.slice(0, 6).map((g) => (
                          <Link
                            key={g.slug}
                            href={`${p.href}/${g.slug}`}
                            className={styles.gradeTag}
                            prefetch={false}
                            title={`View ${p.name} in ${g.name}`}
                          >
                            {g.name}
                          </Link>
                        ))}
                        {p.grades.length > 6 ? (
                          <Link href={p.href} className={styles.gradeMore} title={`See all ${p.grades.length} grades`}>
                            +{p.grades.length - 6}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  <div className={styles.cardActions}>
                    <Link href={p.href} className={`btn ${styles.btnOutlineNavy}`} data-gsap-btn>
                      <span>View Details</span>
                    </Link>
                    <Link href={enquiryHref(p, products)} className={`btn ${styles.btnSolidRed}`} data-gsap-btn>
                      <span>Enquire</span>
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}

      {/* Quick View Modal with multi-image gallery */}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="qv-title"
        onClose={onDialogClose}
        onClick={(e) => e.target === e.currentTarget && closeQv()}
      >
        {cur ? (
          <div ref={dialogBoxRef} className={styles.dialogBox}>
            <QuickViewGallery product={cur} />
            <div className={styles.dialogBody}>
              <div className={styles.dialogHead}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className={styles.dialogCat}>
                    <span className={styles.catDot} aria-hidden="true" />
                    {cur.categoryName}
                  </span>
                  <h2 id="qv-title">{cur.name}</h2>
                </div>
                <button
                  type="button"
                  className="circle-btn press"
                  data-gsap-btn
                  aria-label="Close quick view"
                  onClick={closeQv}
                >
                  <Icon name="close" size={20} />
                </button>
              </div>
              <div className={styles.dialogCopy}>
                <p>{cur.description}</p>
                {cur.specs.length ? (
                  <dl className={styles.specs}>
                    {cur.specs.map((s) => (
                      <div key={s.label}>
                        <dt>{s.label}</dt>
                        <dd>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {cur.grades.length ? (
                  <div className={styles.grades}>
                    <span className={styles.gradesLabel}>Available Grades</span>
                    <div className={styles.gchips} aria-label="Grades">
                      {cur.grades.map((g) => (
                        <Link key={g.slug} href={`${cur.href}/${g.slug}`} className={styles.gchip}>
                          {g.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
              <div className={styles.dialogFoot}>
                <div className={styles.dialogBtns}>
                  <Btn href={cur.href} variant="navy" small>
                    View Details
                  </Btn>
                  <Btn href={enquiryHref(cur, products)} variant="red" small>
                    Enquire
                  </Btn>
                </div>
                <div className={styles.dialogNav}>
                  <button
                    type="button"
                    className="circle-btn press"
                    data-gsap-btn
                    aria-label="Previous product"
                    onClick={() => go(-1)}
                  >
                    <Icon name="back" size={18} />
                  </button>
                  <button
                    type="button"
                    className="circle-btn solid press"
                    data-gsap-btn
                    aria-label="Next product"
                    onClick={() => go(1)}
                  >
                    <Icon name="arrow" size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
