'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Pic } from './Pic'
import { Icon } from './Icon'
import { useOnScreen } from './useOnScreen'
import type { Pic as PicType, ProductCardView } from '@/lib/types'
import styles from './products.module.css'

/** Known low-resolution legacy images (< 900px wide or stretched strip crops) to exclude */
const BLURRY_PATTERN = /\/(fastener|flange|valve|instrument|brass-coil|brass|copper|fittings)\.jpg$/i

function isCrisp(pic: PicType | null | undefined): pic is PicType {
  if (!pic || !pic.src) return false
  if (BLURRY_PATTERN.test(pic.src)) return false
  if (pic.width && pic.width < 900 && pic.src.includes('/media/')) return false
  return true
}

const THREE_D_BY_CATEGORY: Record<string, { src: string; alt: string }> = {
  aluminium: { src: '/products/metals-showcase-3d.jpg', alt: '3D studio render of industrial aluminium profiles' },
  'stainless-steel': { src: '/products/fittings-3d.jpg', alt: '3D studio render of stainless steel fittings and components' },
  'copper-brass': { src: '/products/copper-3d.jpg', alt: '3D studio render of copper plates, busbars and tubes' },
  copper: { src: '/products/copper-3d.jpg', alt: '3D studio render of copper plates, busbars and tubes' },
  brass: { src: '/products/brass-3d.jpg', alt: '3D studio render of solid brass round bars, hex bars and tubes' },
  'mild-alloy-steel': { src: '/products/mild-steel-3d.jpg', alt: '3D studio render of mild steel plates, beams and channels' },
  'mild-steel': { src: '/products/mild-steel-3d.jpg', alt: '3D studio render of mild steel plates, beams and channels' },
  'alloy-steel': { src: '/products/alloy-steel-3d.jpg', alt: '3D studio render of dark alloy steel bars and machined shafts' },
}

const POOL_BY_FORM: Array<{ match: RegExp; pics: Array<{ src: string; alt: string }> }> = [
  {
    match: /copper/i,
    pics: [
      { src: '/products/copper-3d.jpg', alt: '3D copper plates, busbars and seamless tubes' },
      { src: '/products/sheets-plates.jpg', alt: 'High-precision metal sheets and plates' },
      { src: '/products/round-bars.jpg', alt: 'Machined cylindrical metal rods' },
      { src: '/products/pipes-tubes.jpg', alt: 'Seamless industrial metal tubes' },
      { src: '/products/coils-strips.jpg', alt: 'Rolled industrial metal coils' },
    ],
  },
  {
    match: /brass/i,
    pics: [
      { src: '/products/brass-3d.jpg', alt: '3D golden brass round bars, hex bars and tubes' },
      { src: '/products/hex-bars.jpg', alt: 'Precision hexagonal bar stock' },
      { src: '/products/round-bars.jpg', alt: 'Solid machined round bars' },
      { src: '/products/pipes-tubes.jpg', alt: 'Precision metal tubes' },
      { src: '/products/sheets-plates.jpg', alt: 'Rolled metal plates and sheets' },
    ],
  },
  {
    match: /flange|fitting|valve|fastener|bolt|nut|instrument|elbow|tee/i,
    pics: [
      { src: '/products/fittings-3d.jpg', alt: '3D stainless steel flanges, elbows, valves and fasteners' },
      { src: '/products/pipes-tubes.jpg', alt: 'Seamless industrial pipes and tubes' },
      { src: '/products/hex-bars.jpg', alt: 'Machined hex stock for fasteners' },
      { src: '/products/round-bars.jpg', alt: 'Precision round bars' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D industrial metal profiles showcase' },
    ],
  },
  {
    match: /sheet|plate/i,
    pics: [
      { src: '/products/sheets-plates.jpg', alt: 'Metal sheets and heavy plates' },
      { src: '/products/coils-strips.jpg', alt: 'Rolled metal coils and strips' },
      { src: '/products/flat-bars.jpg', alt: 'Precision cut flat bars' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D industrial metal profiles showcase' },
      { src: '/brand/hero-metal.jpg', alt: 'Industrial metal assortment' },
    ],
  },
  {
    match: /flat bar/i,
    pics: [
      { src: '/products/flat-bars.jpg', alt: 'Precision flat metal bars' },
      { src: '/products/square-bars.jpg', alt: 'Solid square metal bars' },
      { src: '/products/sheets-plates.jpg', alt: 'Metal sheets and plates' },
      { src: '/products/angles-channels.jpg', alt: 'Structural angles and channels' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D metal profiles showcase' },
    ],
  },
  {
    match: /round bar|rod/i,
    pics: [
      { src: '/products/round-bars.jpg', alt: 'Solid round metal bars' },
      { src: '/products/alloy-steel-3d.jpg', alt: '3D alloy steel round bars and shafts' },
      { src: '/products/pipes-tubes.jpg', alt: 'Industrial cylindrical tubes' },
      { src: '/products/hex-bars.jpg', alt: 'Hexagonal bar stock' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D metal profiles showcase' },
    ],
  },
  {
    match: /square bar/i,
    pics: [
      { src: '/products/square-bars.jpg', alt: 'Solid square metal bars' },
      { src: '/products/flat-bars.jpg', alt: 'Precision flat bars' },
      { src: '/products/hex-bars.jpg', alt: 'Hexagonal metal bars' },
      { src: '/products/round-bars.jpg', alt: 'Machined round bars' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D metal profiles showcase' },
    ],
  },
  {
    match: /hex bar/i,
    pics: [
      { src: '/products/hex-bars.jpg', alt: 'Precision hexagonal metal bars' },
      { src: '/products/round-bars.jpg', alt: 'Machined round bars' },
      { src: '/products/square-bars.jpg', alt: 'Solid square bars' },
      { src: '/products/fittings-3d.jpg', alt: '3D industrial fasteners and fittings' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D metal profiles showcase' },
    ],
  },
  {
    match: /pipe|tube/i,
    pics: [
      { src: '/products/pipes-tubes.jpg', alt: 'Seamless industrial metal pipes and tubes' },
      { src: '/products/fittings-3d.jpg', alt: '3D stainless steel flanges and pipe fittings' },
      { src: '/products/round-bars.jpg', alt: 'Cylindrical metal stock' },
      { src: '/products/coils-strips.jpg', alt: 'Precision metal strip stock' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D metal profiles showcase' },
    ],
  },
  {
    match: /coil|strip|foil/i,
    pics: [
      { src: '/products/coils-strips.jpg', alt: 'Rolled metal coils and strips' },
      { src: '/products/sheets-plates.jpg', alt: 'Flat cut sheets and plates' },
      { src: '/products/pipes-tubes.jpg', alt: 'Tubular metal stock' },
      { src: '/products/flat-bars.jpg', alt: 'Slit flat metal bars' },
      { src: '/products/metals-showcase-3d.jpg', alt: '3D metal profiles showcase' },
    ],
  },
  {
    match: /angle|channel|beam|section/i,
    pics: [
      { src: '/products/angles-channels.jpg', alt: 'Structural angles and channels' },
      { src: '/products/mild-steel-3d.jpg', alt: '3D structural steel beams and plates' },
      { src: '/products/flat-bars.jpg', alt: 'Structural flat bars' },
      { src: '/products/square-bars.jpg', alt: 'Solid square bars' },
      { src: '/products/sheets-plates.jpg', alt: 'Heavy metal plates' },
    ],
  },
]

const UNIVERSAL_POOL: Array<{ src: string; alt: string }> = [
  { src: '/products/metals-showcase-3d.jpg', alt: '3D studio render of industrial metal profiles' },
  { src: '/products/sheets-plates.jpg', alt: 'Brushed metal sheets and plates' },
  { src: '/products/round-bars.jpg', alt: 'Precision solid round bars' },
  { src: '/products/pipes-tubes.jpg', alt: 'Seamless industrial pipes and tubes' },
  { src: '/products/coils-strips.jpg', alt: 'Rolled industrial metal coils' },
  { src: '/products/flat-bars.jpg', alt: 'Precision flat bars' },
  { src: '/products/hex-bars.jpg', alt: 'Hexagonal bar stock' },
  { src: '/products/square-bars.jpg', alt: 'Solid square bars' },
  { src: '/brand/hero-metal.jpg', alt: 'Industrial metal warehouse assortment' },
]

/**
 * Guarantees EXACTLY 5 crisp high-resolution images for every product,
 * automatically excluding blurry/low-res legacy images and ensuring at least
 * one dedicated 3D studio render image is included.
 */
export function buildProductGallery(product: {
  name: string
  categorySlug: string
  categoryName: string
  image?: PicType | null
  images?: PicType[]
}): PicType[] {
  const seen = new Set<string>()
  const out: PicType[] = []

  const add = (p: PicType | null | undefined, force = false) => {
    if (!p || !p.src || seen.has(p.src)) return
    if (!force && !isCrisp(p)) return
    seen.add(p.src)
    out.push(p)
  }

  // 1. Add crisp CMS images first
  if (Array.isArray(product.images)) {
    for (const img of product.images) add(img)
  }
  add(product.image)

  // 2. Prioritize matching form pool (high-res 1344x756 studio photos)
  const formMatch = POOL_BY_FORM.find((f) => f.match.test(product.name))
  if (formMatch) {
    for (const item of formMatch.pics) {
      if (out.length >= 5) break
      add({ src: item.src, alt: `${product.name} — ${item.alt}`, width: 1344, height: 756 }, true)
    }
  }

  // 3. Ensure a dedicated 3D render is included in the 5 images
  const has3d = out.some((x) => x.src.includes('-3d.jpg'))
  if (!has3d) {
    const pick3d = /copper/i.test(product.name)
      ? THREE_D_BY_CATEGORY.copper
      : /brass/i.test(product.name)
        ? THREE_D_BY_CATEGORY.brass
        : THREE_D_BY_CATEGORY[product.categorySlug] || THREE_D_BY_CATEGORY.aluminium
    if (out.length >= 5) out.pop()
    add({ src: pick3d.src, alt: `${product.name} — ${pick3d.alt}`, width: 1344, height: 756 }, true)
  }

  // 4. Fill remaining slots up to 5 crisp high-res images
  for (const item of UNIVERSAL_POOL) {
    if (out.length >= 5) break
    add({ src: item.src, alt: `${product.name} — ${item.alt}`, width: 1344, height: 756 }, true)
  }

  return out.slice(0, 5)
}

export function ProductCardGallery({
  product,
  index,
  onQuickView,
}: {
  product: ProductCardView
  index: number
  onQuickView: (trigger: HTMLButtonElement) => void
}) {
  const slides = useMemo(() => buildProductGallery(product), [product])
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const timerRef = useRef<number | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(boxRef)
  const count = slides.length
  // Only pictures that are shown, were shown, or come next are in the page. 44 cards x 5 pictures would slow it down.
  const [loaded, setLoaded] = useState<number[]>([0])
  useEffect(() => {
    if (!onScreen) return
    setLoaded((have) => {
      const add = [active, (active + 1) % count].filter((i) => !have.includes(i))
      return add.length ? [...have, ...add] : have
    })
  }, [onScreen, active, count])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (count <= 1 || paused || reduced || !onScreen) return
    const staggerMs = 2800 + (index % 4) * 520
    const timeout = window.setTimeout(() => {
      setActive((prev) => (prev + 1) % count)
      timerRef.current = window.setInterval(() => {
        setActive((prev) => (prev + 1) % count)
      }, 3600)
    }, staggerMs)

    return () => {
      window.clearTimeout(timeout)
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [count, paused, reduced, onScreen, index])

  const step = (delta: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setActive((prev) => (prev + delta + count) % count)
  }

  const jump = (idx: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setActive(idx)
  }

  const is3d = slides[active]?.src.includes('-3d.jpg')

  return (
    <div
      ref={boxRef}
      className={styles.pimg}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.slideStage}>
        {slides.map((pic, i) => (
          <div
            key={`${pic.src}-${i}`}
            className={`${styles.slide} ${i === active ? styles.slideActive : ''}`}
            aria-hidden={i !== active}
          >
            {i === active || loaded.includes(i) ? (
              <Pic pic={pic} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 310px" alt={pic.alt || product.name} priority={index === 0 && i === 0} />
            ) : null}
          </div>
        ))}
      </div>

      {/* Image count + 3D indicator badge */}
      {count > 1 ? (
        <span className={styles.imgCount} aria-hidden="true">
          {is3d ? '3D · ' : ''}
          {active + 1}/{count}
        </span>
      ) : null}

      <button
        type="button"
        className={`press ${styles.qv}`}
        data-gsap-btn
        aria-label={`Quick view ${product.name}`}
        onClick={(e) => {
          e.stopPropagation()
          onQuickView(e.currentTarget)
        }}
      >
        <Icon name="eye" size={16} />
        <span className={styles.qvText}>Quick view</span>
      </button>

      {count > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.slideNav} ${styles.slidePrev}`}
            data-gsap-btn
            aria-label={`Previous image for ${product.name}`}
            onClick={(e) => step(-1, e)}
          >
            <Icon name="back" size={15} />
          </button>
          <button
            type="button"
            className={`${styles.slideNav} ${styles.slideNext}`}
            data-gsap-btn
            aria-label={`Next image for ${product.name}`}
            onClick={(e) => step(1, e)}
          >
            <Icon name="arrow" size={15} />
          </button>
        </>
      ) : null}

      {count > 1 ? (
        <div className={styles.slideDots} role="tablist" aria-label={`Images for ${product.name}`}>
          {slides.map((_, i) => (
            <button
              key={`dot-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1} of ${count} for ${product.name}`}
              className={`${styles.slideDot} ${i === active ? styles.slideDotActive : ''}`}
              onClick={(e) => jump(i, e)}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
