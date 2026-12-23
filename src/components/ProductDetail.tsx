'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Pic } from './Pic'
import { Icon } from './Icon'
import { Btn } from './Btn'
import { Calculator } from './Calculator'
import { RealisticMetalPreview } from './RealisticMetalPreview'
import { buildProductGallery } from './ProductCardGallery'
import { enquiryHref } from '@/lib/enquiryLink'
import { productWaText, waLink } from '@/lib/site'
import { SHAPE_DIMS, parseNumber, weightKg, type DimKey } from '@/lib/calc'
import { fmtKg } from '@/lib/format'
import type { CalculatorView, ProductCardView, ProductView, RangeView } from '@/lib/types'
import styles from './productdetail.module.css'

const SCALE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10]
function niceCeil(v: number) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  for (const m of SCALE_STEPS) if (m * p >= v) return m * p
  return 10 * p
}
const nf = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function upperBound(v: string): number | null {
  if (/balance/i.test(v)) return null
  const nums = v.match(/\d+(?:\.\d+)?/g)
  return nums ? Math.max(...nums.map(Number)) : null
}

function rangeOf(calc: CalculatorView, key: DimKey): RangeView | null {
  if (key === 'wall') return null
  return (calc.ranges as Record<string, RangeView | undefined>)[key] || null
}

function niceDefault(r: RangeView) {
  if (r.default !== null && r.default !== undefined) return r.default
  const raw = r.min + (r.max - r.min) * 0.15
  const step = r.max - r.min >= 1000 ? 10 : r.max - r.min >= 50 ? 1 : 0.05
  return clamp(Math.round(raw / step) * step, r.min, r.max)
}

function miniInitial(calc: CalculatorView): Record<string, string> {
  const out: Record<string, string> = {}
  for (const d of SHAPE_DIMS[calc.shape]) {
    const r = rangeOf(calc, d.key)
    if (r) out[d.key] = String(niceDefault(r))
  }
  if (calc.shape === 'tube') {
    const od = Number(out.outerDiameter) || 50
    out.wall = String(Math.max(0.5, Math.min(2, Math.round(od / 10))))
  }
  return out
}

function MiniCalculator({
  calc,
  density,
  enquiryHref: enq,
  categorySlug,
}: {
  calc: CalculatorView
  density: number
  enquiryHref: string
  categorySlug?: string
}) {
  const dims = SHAPE_DIMS[calc.shape]
  const [vals, setVals] = useState<Record<string, string>>(() => miniInitial(calc))
  const [pieces, setPieces] = useState('1')

  const parsed = useMemo(() => {
    const out: Record<string, number | null> = {}
    for (const d of dims) out[d.key] = parseNumber(vals[d.key] ?? '')
    return out
  }, [vals, dims])
  const piecesN = parseNumber(pieces)
  const piecesOk = piecesN !== null && Number.isInteger(piecesN) && piecesN >= 1

  const valid =
    piecesOk &&
    dims.every((d) => {
      const v = parsed[d.key]
      return v !== null && v > 0
    }) &&
    (calc.shape !== 'tube' || ((parsed.wall as number) || 0) < ((parsed.outerDiameter as number) || 0) / 2)

  const num = Object.fromEntries(dims.map((d) => [d.key, parsed[d.key] ?? 0])) as Record<string, number>
  const kg = valid ? weightKg(calc.shape, num, density, piecesN as number) : null

  return (
    <div className={styles.miniCalc}>
      <RealisticMetalPreview
        shape={calc.shape}
        num={num}
        calc={calc}
        pieces={piecesOk ? (piecesN as number) : 1}
        categorySlug={categorySlug}
        compact
      />

      <div className={styles.miniFields}>
        {dims.map((d) => {
          const r = rangeOf(calc, d.key)
          const step = r ? (r.max - r.min >= 1000 ? 10 : r.max - r.min >= 50 ? 1 : 0.05) : 0.5
          return (
            <label key={d.key} className={styles.miniField}>
              <span>{d.label} (mm)</span>
              <input
                type="text"
                inputMode="decimal"
                value={vals[d.key] ?? ''}
                onChange={(e) => setVals((s) => ({ ...s, [d.key]: e.target.value }))}
              />
              {r ? (
                <input
                  type="range"
                  aria-label={`${d.label} slider`}
                  min={r.min}
                  max={r.max}
                  step={step}
                  value={clamp(parsed[d.key] ?? r.min, r.min, r.max)}
                  onChange={(e) => setVals((s) => ({ ...s, [d.key]: e.target.value }))}
                  style={{ height: 14, marginTop: 2, accentColor: '#a82018', cursor: 'pointer' }}
                />
              ) : null}
            </label>
          )
        })}
        <label className={styles.miniField}>
          <span>Pieces</span>
          <input
            type="text"
            inputMode="numeric"
            value={pieces}
            onChange={(e) => setPieces(e.target.value)}
          />
          <input
            type="range"
            aria-label="Pieces slider"
            min={1}
            max={50}
            step={1}
            value={clamp(piecesOk ? (piecesN as number) : 1, 1, 50)}
            onChange={(e) => setPieces(e.target.value)}
            style={{ height: 14, marginTop: 2, accentColor: '#0d2350', cursor: 'pointer' }}
          />
        </label>
      </div>

      <div className={styles.miniResult}>
        <p className={styles.miniKg} aria-live="polite">
          {kg !== null ? (
            <>
              ≈ {fmtKg(kg)} <small>kg</small>
            </>
          ) : (
            '—'
          )}
        </p>
        <p className={styles.miniNote}>Theoretical weight; actual varies with tolerance.</p>
      </div>

      <Link href={enq} className={`btn ${styles.miniQuoteBtn}`} data-gsap-btn>
        <span>Ask for a quote</span>
        <Icon name="arrow" size={16} />
      </Link>
    </div>
  )
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.5 9.5c.3 1.4 1.6 3.1 3.5 4l1.2-1.1c.2-.2.5-.2.8-.1l1.5.7c.3.2.4.5.3.8-.3.9-1.1 1.4-2 1.3-2.9-.3-5.9-3.2-6.4-6.2-.1-.9.4-1.7 1.3-2 .3-.1.7 0 .8.3l.7 1.5c.1.3 0 .6-.2.8L9.5 9.5z" strokeWidth="1.35" />
    </svg>
  )
}

type TabId = 'overview' | 'sizes' | 'grades' | 'composition' | 'calculator'

export function ProductDetail({
  product,
  initialGrade,
  related,
  whatsapp,
  allRefs,
}: {
  product: ProductView
  initialGrade: string | null
  related: ProductCardView[]
  whatsapp: string
  allRefs: { slug: string; categorySlug: string }[]
}) {
  const [gradeSlug, setGradeSlug] = useState<string | null>(initialGrade ?? product.grades[0]?.slug ?? null)
  const g = product.grades.find((x) => x.slug === gradeSlug) || null
  const [img, setImg] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const [tab, setTab] = useState<TabId>('overview')

  const rootRef = useRef<HTMLDivElement>(null)
  const tabPanelRef = useRef<HTMLDivElement>(null)
  const factsRef = useRef<HTMLDListElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)

  const pics = useMemo(() => buildProductGallery(product), [product])
  const hasSizes = product.sizeRanges.length > 0 || product.tempers.length > 0
  const hasGrades = product.grades.length > 0
  const calc = product.calculator

  const tabs = useMemo(
    () =>
      [
        { id: 'overview' as const, label: 'Overview', on: true },
        { id: 'sizes' as const, label: 'Sizes & Tempers', on: hasSizes },
        { id: 'grades' as const, label: 'All Grades', on: hasGrades },
        { id: 'composition' as const, label: 'Composition', on: hasGrades },
        { id: 'calculator' as const, label: 'Weight Calculator', on: Boolean(calc) },
      ].filter((t) => t.on),
    [hasSizes, hasGrades, calc],
  )

  // Auto-change gallery images like Shopify when multiple exist and not zoomed
  useEffect(() => {
    if (pics.length <= 1 || zoom) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      setImg((prev) => (prev + 1) % pics.length)
    }, 4200)
    return () => window.clearInterval(id)
  }, [pics.length, zoom])

  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [zoom])

  // Initial page entrance GSAP choreography
  useEffect(() => {
    if (!rootRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.registerPlugin(ScrollTrigger)

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-stage]', {
        y: 26,
        opacity: 0,
        scale: 0.97,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
      gsap.from('[data-hero-info] > *', {
        y: 22,
        opacity: 0,
        duration: 0.62,
        stagger: 0.065,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
      gsap.from('[data-tabs-bar]', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        delay: 0.18,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
      gsap.from('[data-steps-bar]', {
        y: 24,
        opacity: 0,
        duration: 0.62,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '[data-steps-bar]', start: 'top 90%', once: true },
      })
      const relCards = gsap.utils.toArray<HTMLElement>('[data-rel-card]')
      if (relCards.length) {
        gsap.from(relCards, {
          y: 28,
          opacity: 0,
          scale: 0.96,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: relCards[0], start: 'top 88%', once: true },
        })
      }
      gsap.from('[data-cta-band]', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '[data-cta-band]', start: 'top 90%', once: true },
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  // GSAP animate tab panel switch
  useEffect(() => {
    if (!tabPanelRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const items = tabPanelRef.current!.querySelectorAll<HTMLElement>('[data-bento-card]')
      if (items.length) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 20, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' },
        )
      } else {
        gsap.fromTo(
          tabPanelRef.current!,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity' },
        )
      }
    }, tabPanelRef)
    return () => ctx.revert()
  }, [tab])

  const pickGrade = useCallback(
    (slug: string) => {
      if (slug === gradeSlug) return
      setGradeSlug(slug)
      window.history.replaceState(null, '', `${product.href}/${slug}`)
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (factsRef.current) {
          gsap.fromTo(
            factsRef.current,
            { opacity: 0.35, y: 8 },
            { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' },
          )
        }
        if (descRef.current) {
          gsap.fromTo(
            descRef.current,
            { opacity: 0.35, y: 6 },
            { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity' },
          )
        }
      }
    },
    [gradeSlug, product.href],
  )

  const switchTab = (next: TabId) => {
    setTab(next)
    const bar = document.getElementById('detail-tabs')
    if (bar && bar.getBoundingClientRect().top < 0) {
      bar.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const track = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!zoom) return
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}% ${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
  }
  const goImg = (d: number) => {
    setImg((i) => (i + d + pics.length) % pics.length)
    setZoom(false)
  }

  const enq = enquiryHref(product, allRefs, g?.slug)
  const wa = waLink(whatsapp, productWaText(product.name, g?.name))
  const desc = g?.description || product.description

  const infoRows: { k: string; v: string }[] = g
    ? [
        { k: 'Series', v: g.series || '—' },
        { k: 'Equivalent', v: g.equivalent || '—' },
        ...product.specs.filter((s) => s.label !== 'Temper').slice(0, 1).map((s) => ({ k: s.label, v: s.value })),
        { k: 'Density (approx.)', v: `${g.density.toFixed(2)} g/cm³` },
      ]
    : product.specs.slice(0, 4).map((s) => ({ k: s.label, v: s.value }))

  const comp = g?.composition || []
  const compMax = Math.max(0, ...comp.map((c) => upperBound(c.value) ?? 0))

  return (
    <div ref={rootRef} className={styles.page}>
      {/* Breadcrumb */}
      <div className={`wrap ${styles.crumbWrap}`}>
        <nav aria-label="Breadcrumb">
          <ol className={styles.crumbs}>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/products">Products</Link></li>
            <li><Link href={`/products?metal=${product.categorySlug}`}>{product.categoryName}</Link></li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>
      </div>

      {/* Hero Two-Column Overview */}
      <section className={`wrap ${styles.overview}`}>
        {/* Left: Product Image Stage */}
        <div className={styles.gallery} data-hero-stage>
          <div className={styles.stageBox}>
            {pics.length ? (
              <button
                type="button"
                className={styles.zoomBtn}
                aria-label={zoom ? 'Zoom out of the product image' : 'Zoom the product image'}
                aria-pressed={zoom}
                style={{ cursor: zoom ? 'zoom-out' : 'zoom-in', touchAction: zoom ? 'none' : 'pan-y' }}
                onClick={() => setZoom((z) => !z)}
                onPointerMove={track}
                onPointerDown={track}
              >
                <span className={styles.zoomLayer} style={{ transform: `scale(${zoom ? 2.15 : 1})`, transformOrigin: origin }}>
                  {pics.map((p, i) => (
                    <span
                      key={p.src + i}
                      className={styles.slide}
                      style={{ opacity: i === img ? 1 : 0, transform: `scale(${i === img ? 1 : 1.08})` }}
                    >
                      <Pic pic={p} sizes="(max-width: 900px) 100vw, 560px" priority={i === 0} />
                    </span>
                  ))}
                </span>
              </button>
            ) : (
              <Pic pic={null} sizes="560px" alt={`${product.name} photo not yet available`} />
            )}

            {/* Top-right circular zoom icon button (matches reference) */}
            {pics.length ? (
              <button
                type="button"
                className={styles.zoomIconBtn}
                data-gsap-btn
                aria-label={zoom ? 'Zoom out' : 'Zoom in'}
                onClick={() => setZoom((z) => !z)}
              >
                <Icon name="zoom" size={17} />
              </button>
            ) : null}

            {pics.length > 1 ? (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowL}`}
                  data-gsap-btn
                  aria-label="Previous image"
                  onClick={() => goImg(-1)}
                >
                  <Icon name="back" size={18} />
                </button>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.arrowR}`}
                  data-gsap-btn
                  aria-label="Next image"
                  onClick={() => goImg(1)}
                >
                  <Icon name="arrow" size={18} />
                </button>
              </>
            ) : null}
          </div>

          {pics.length > 1 ? (
            <div className={styles.thumbs}>
              {pics.map((p, i) => (
                <button
                  key={p.src + i}
                  type="button"
                  className={`${styles.thumb} ${i === img ? styles.thumbActive : ''}`}
                  data-gsap-btn
                  aria-label={p.alt || `Picture ${i + 1}`}
                  aria-pressed={i === img}
                  onClick={() => {
                    setImg(i)
                    setZoom(false)
                  }}
                >
                  <Pic pic={p} alt="" sizes="120px" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Title, Grade Selector, Summary Table, CTAs */}
        <div className={styles.info} data-hero-info>
          <h1 className={styles.title}>
            {product.name} {g ? <span className={styles.titleGrade}>{g.name}</span> : null}
          </h1>
          <p ref={descRef} className={styles.desc}>
            {desc}
          </p>

          {hasGrades ? (
            <div className={styles.gradePick}>
              <span id="grade-label" className={styles.gradePickLabel}>
                Grade (tap to select)
              </span>
              <div className={styles.gradeChips} role="group" aria-labelledby="grade-label">
                {product.grades.map((x) => (
                  <button
                    key={x.slug}
                    type="button"
                    className={`chip ${styles.gradeChip} ${x.slug === g?.slug ? styles.gradeChipActive : ''}`}
                    data-gsap-btn
                    aria-pressed={x.slug === g?.slug}
                    onClick={() => pickGrade(x.slug)}
                  >
                    {x.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <dl ref={factsRef} className={styles.facts} data-testid="facts">
            {infoRows.map((r) => (
              <div key={r.k} className={styles.factRow}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.ctas}>
            <Link href={enq} className={`btn ${styles.ctaRed}`} data-gsap-btn>
              <span>{g ? 'Enquire for this grade' : 'Enquire about this product'}</span>
              <Icon name="arrow" size={16} />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${styles.ctaWa}`}
              data-gsap-btn
            >
              <WhatsAppIcon size={17} />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Horizontal Tab Strip */}
      <div id="detail-tabs" className={`wrap ${styles.tabsWrap}`} data-tabs-bar>
        <div className={styles.tabsRow} role="tablist" aria-label="Product details tabs">
          {tabs.map((t) => {
            const on = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={`${styles.tabBtn} ${on ? styles.tabBtnActive : ''}`}
                data-gsap-btn
                onClick={() => switchTab(t.id)}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Panel Content */}
      <section className={`wrap ${styles.panelSection}`}>
        <div ref={tabPanelRef} role="tabpanel" className={styles.tabPanel}>
          {tab === 'overview' ? (
            <div className={styles.bento}>
              {/* Card 1: Sizes & Tempers */}
              <div className={styles.bentoCard} data-bento-card>
                <h2 className={styles.bentoTitle}>Sizes &amp; Tempers</h2>
                {product.sizeRanges.length ? (
                  <dl className={styles.sizeSummary}>
                    {product.sizeRanges.slice(0, 4).map((r) => (
                      <div key={r.label}>
                        <dt>{r.label}</dt>
                        <dd>
                          {r.min !== null && r.max !== null
                            ? `${nf(r.min)} – ${nf(r.max)} ${r.unit}`
                            : r.text}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className={styles.bentoMuted}>Standard and custom cut sizes supplied as per your requirement.</p>
                )}

                {product.tempers.length ? (
                  <div className={styles.bentoTempers}>
                    <span className={styles.bentoSubLabel}>Tempers</span>
                    <div className={styles.temperPills}>
                      {product.tempers.map((t) => (
                        <span key={t} className={styles.temperPill}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {hasSizes ? (
                  <button
                    type="button"
                    className={styles.inlineRedLink}
                    data-gsap-btn
                    onClick={() => switchTab('sizes')}
                  >
                    <span>View size details</span>
                    <Icon name="arrow" size={14} />
                  </button>
                ) : null}
              </div>

              {/* Card 2: Grade Information + Composition link */}
              <div className={styles.bentoCard} data-bento-card>
                <h2 className={styles.bentoTitle}>Grade information</h2>
                <dl className={styles.gradeInfoBox}>
                  <div>
                    <dt>Grade</dt>
                    <dd>{g ? g.name : 'Standard'}</dd>
                  </div>
                  <div>
                    <dt>Series</dt>
                    <dd>{g?.series || product.categoryName}</dd>
                  </div>
                  <div>
                    <dt>Typical uses</dt>
                    <dd>{g?.uses || product.applications.map((a) => a.title).join(', ') || 'General industrial use'}</dd>
                  </div>
                </dl>

                {hasGrades ? (
                  <button
                    type="button"
                    className={styles.inlineRedLink}
                    data-gsap-btn
                    onClick={() => switchTab('grades')}
                  >
                    <span>Compare all {product.grades.length} grades</span>
                    <Icon name="arrow" size={14} />
                  </button>
                ) : null}

                <div className={styles.bentoDivider} />

                <h3 className={styles.bentoSubHeading}>Composition &amp; properties</h3>
                {comp.length ? (
                  <button
                    type="button"
                    className={styles.inlineRedLink}
                    data-gsap-btn
                    onClick={() => switchTab('composition')}
                  >
                    <span>View composition &amp; test values</span>
                    <Icon name="arrow" size={14} />
                  </button>
                ) : (
                  <Link href={enq} className={styles.inlineRedLink} data-gsap-btn>
                    <span>Request mill test certificate values</span>
                    <Icon name="arrow" size={14} />
                  </Link>
                )}
              </div>

              {/* Card 3: Embedded Live Weight Calculator */}
              <div className={styles.bentoCard} data-bento-card>
                <h2 className={styles.bentoTitle}>Weight calculator</h2>
                {calc ? (
                  <MiniCalculator
                    calc={calc}
                    density={g?.density ?? 2.7}
                    enquiryHref={enq}
                    categorySlug={product.categorySlug}
                  />
                ) : (
                  <div className={styles.noCalc}>
                    <p className={styles.bentoMuted}>
                      Need an exact weight or freight estimate for {product.name}? Share your dimensions and quantity for a quick quote.
                    </p>
                    <Link href={enq} className={`btn ${styles.miniQuoteBtn}`} data-gsap-btn>
                      <span>Ask for a quote</span>
                      <Icon name="arrow" size={16} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {tab === 'sizes' && hasSizes ? (
            <div className={styles.detailCard} data-bento-card>
              <h2 className={styles.bentoTitle}>Sizes and tempers</h2>
              <div className={styles.sizesGrid}>
                <div className={styles.bars}>
                  {product.sizeRanges.map((r) => {
                    const isNum = r.min !== null && r.max !== null
                    const scale = isNum ? niceCeil(r.max as number) : 1
                    return (
                      <div key={r.label} className={styles.bar}>
                        <div className={styles.barHead}>
                          <strong>{r.label}</strong>
                          <span>{isNum ? `${nf(r.min as number)} – ${nf(r.max as number)} ${r.unit}` : r.text}</span>
                        </div>
                        {isNum ? (
                          <div className={styles.track} aria-hidden="true">
                            <div
                              className={styles.fill}
                              style={{
                                left: `${((r.min as number) / scale) * 100}%`,
                                width: `${(((r.max as number) - (r.min as number)) / scale) * 100}%`,
                              }}
                            />
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
                {product.tempers.length ? (
                  <div className={styles.tempersBox}>
                    <h3>Available Tempers</h3>
                    <ul>
                      {product.tempers.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {tab === 'grades' && hasGrades ? (
            <div className={styles.detailCard} data-bento-card>
              <h2 className={styles.bentoTitle}>All {product.name.toLowerCase().replace(/^aluminium /, '')} grades</h2>
              <div className="table-scroll">
                <table className={`t ${styles.gradeTable}`}>
                  <thead>
                    <tr>
                      <th scope="col">Grade (tap to select)</th>
                      <th scope="col">Series</th>
                      <th scope="col">Equivalent</th>
                      <th scope="col">Typical uses</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.grades.map((x) => (
                      <tr key={x.slug} className={x.slug === g?.slug ? styles.activeGradeRow : undefined}>
                        <th scope="row">
                          <button
                            type="button"
                            className={`press ${styles.gradeBtn}`}
                            data-gsap-btn
                            aria-pressed={x.slug === g?.slug}
                            onClick={() => pickGrade(x.slug)}
                          >
                            {x.name}
                          </button>
                        </th>
                        <td>{x.series || '—'}</td>
                        <td>{x.equivalent || '—'}</td>
                        <td>{x.uses || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {tab === 'composition' && hasGrades ? (
            <div className={styles.detailCard} data-bento-card>
              <h2 className={styles.bentoTitle}>
                Composition and properties {g ? `— ${g.name}` : ''}
              </h2>
              {comp.length ? (
                <div className={styles.comp}>
                  <div className={styles.compBars}>
                    {comp.map((c) => {
                      const ub = upperBound(c.value)
                      return (
                        <div key={c.element} className={styles.compRow}>
                          <span className={styles.compName}>{c.element}</span>
                          <span className={styles.compTrack} aria-hidden="true">
                            {ub !== null && compMax > 0 ? (
                              <span className={styles.compFill} style={{ width: `${(ub / compMax) * 100}%` }} />
                            ) : null}
                          </span>
                          <span className={styles.compVal}>
                            {/balance/i.test(c.value) ? 'Balance' : `${c.value.replace(/^max\s*/i, '≤ ')}%`}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  {g?.properties ? (
                    <div className={styles.props}>
                      <h3>Typical {g.properties.temper || ''} properties</h3>
                      <dl>
                        {(
                          [
                            ['Tensile strength', g.properties.tensileStrength],
                            ['Yield strength', g.properties.yieldStrength],
                            ['Elongation', g.properties.elongation],
                            ['Brinell hardness', g.properties.brinellHardness],
                          ] as const
                        )
                          .filter(([, v]) => v)
                          .map(([k, v]) => (
                            <div key={k}>
                              <dt>{k}</dt>
                              <dd>{v}</dd>
                            </div>
                          ))}
                      </dl>
                      {g.properties.note ? <p>{g.properties.note}</p> : null}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className={styles.compAsk}>
                  <p>Ask us for the mill test certificate values for this grade{g ? ` (${g.name})` : ''}.</p>
                  <Btn href={enq} variant="navy" small>
                    Ask for certificate values
                  </Btn>
                </div>
              )}
            </div>
          ) : null}

          {tab === 'calculator' && calc ? (
            <div className={styles.calcFullWrap} data-bento-card>
              <Calculator
                key={`${product.slug}-${g?.slug ?? 'default'}`}
                calc={calc}
                density={g?.density ?? 2.7}
                gradeName={g?.name ?? null}
                enquiryHref={enq}
                categorySlug={product.categorySlug}
              />
            </div>
          ) : null}
        </div>
      </section>

      {/* 3 Simple Steps Strip (matches reference) */}
      <section className="wrap" data-steps-bar>
        <div className={styles.stepsStrip}>
          <strong className={styles.stepsTitle}>Get the right material in 3 simple steps</strong>
          <span className={styles.stepsDivider} aria-hidden="true" />
          <div className={styles.stepsItems}>
            <button
              type="button"
              className={styles.stepItem}
              data-gsap-btn
              onClick={() => switchTab(hasGrades ? 'grades' : 'overview')}
            >
              <span className={styles.stepIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l9 5-9 5-9-5 9-5z" />
                  <path d="M3 13l9 5 9-5" />
                  <path d="M3 18l9 5 9-5" />
                </svg>
              </span>
              <span>Choose the grade</span>
            </button>

            <span className={styles.stepArrow} aria-hidden="true">→</span>

            <button
              type="button"
              className={styles.stepItem}
              data-gsap-btn
              onClick={() => switchTab(hasSizes ? 'sizes' : 'overview')}
            >
              <span className={styles.stepIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  <path d="M9 9l-5-5M15 9l5-5M9 15l-5 5M15 15l5 5" />
                </svg>
              </span>
              <span>Fix the size</span>
            </button>

            <span className={styles.stepArrow} aria-hidden="true">→</span>

            <button
              type="button"
              className={styles.stepItem}
              data-gsap-btn
              onClick={() => switchTab(hasSizes ? 'sizes' : 'overview')}
            >
              <span className={styles.stepIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <circle cx="9" cy="7" r="2.2" fill="#eef2f8" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <circle cx="15" cy="12" r="2.2" fill="#eef2f8" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                  <circle cx="11" cy="17" r="2.2" fill="#eef2f8" />
                </svg>
              </span>
              <span>Confirm the temper</span>
            </button>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length ? (
        <section className={`wrap ${styles.relatedSection}`}>
          <div className={styles.relHead}>
            <span className={styles.relEyebrow}>
              <span className={styles.relEyebrowLine} aria-hidden="true" />
              RELATED PRODUCTS
            </span>
            <h2 className={styles.relTitle} data-split="">Related products</h2>
          </div>

          <div className={styles.related}>
            {related.map((r) => {
              const crispThumb = buildProductGallery(r)[0] || r.image
              return (
                <Link key={r.href} href={r.href} className={styles.rel} data-rel-card data-gsap-btn>
                  <span className={styles.relPic}>
                    <Pic pic={crispThumb} alt={r.name} sizes="(max-width: 640px) 100vw, 280px" />
                  </span>
                  <span className={styles.relFoot}>
                    <span className={styles.relName}>{r.name}</span>
                    <Icon name="arrow" size={16} className={styles.relArrow} />
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}

      {/* Dark Navy Bottom CTA Banner (matches reference, Footer remains untouched!) */}
      <section className={`wrap ${styles.ctaBandWrap}`} data-cta-band>
        <div className={styles.ctaBand}>
          <div className={styles.ctaBandLeft}>
            <span className={styles.ctaBandAccent} aria-hidden="true" />
            <h2>Tell us the metal, grade and size you need</h2>
          </div>
          <div className={styles.ctaBandBtns}>
            <Link href={enq} className={`btn ${styles.ctaBandRed}`} data-gsap-btn>
              <span>Send enquiry</span>
              <Icon name="arrow" size={16} />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${styles.ctaBandWa}`}
              data-gsap-btn
            >
              <WhatsAppIcon size={17} />
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
