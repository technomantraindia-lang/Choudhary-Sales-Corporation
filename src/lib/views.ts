import type { Media } from '@/payload-types'
import type { GradeView, Pic, ProductCardView, ProductView } from './types'

// Small helpers without any database access

export function toPic(m: Media | number | null | undefined, altOverride?: string | null): Pic | null {
  if (!m || typeof m === 'number' || !m.url) return null
  return {
    src: m.url,
    alt: altOverride || m.alt || '',
    width: m.width || 800,
    height: m.height || 600,
  }
}

export function cardView(p: ProductView): ProductCardView {
  return {
    slug: p.slug,
    name: p.name,
    description: p.description,
    categorySlug: p.categorySlug,
    categoryName: p.categoryName,
    href: p.href,
    image: p.images[0] || null,
    images: p.images,
    specs: p.specs,
    grades: p.grades.map((g) => ({ slug: g.slug, name: g.name })),
  }
}

/** Aluminium grade finder: which products list which grade. */
export function buildGradeFinder(products: ProductView[], categorySlug = 'aluminium') {
  const cols = products.filter((p) => p.categorySlug === categorySlug && p.grades.length > 0)
  const seen = new Map<string, GradeView>()
  for (const p of cols) for (const g of p.grades) if (!seen.has(g.slug)) seen.set(g.slug, g)
  const rows = [...seen.values()].sort((a, b) => a.order - b.order)
  return { cols, rows }
}
