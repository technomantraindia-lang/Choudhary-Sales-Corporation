import { cache } from 'react'
import type { Media, Product, Grade, BlogPost, Category, SiteSetting } from '@/payload-types'
import { getPayloadClient } from './payload'
import { toPic } from './views'
import type { BlogView, CalculatorView, GradeView, Pic, ProductView, RangeView } from './types'

export { buildGradeFinder, cardView, toPic } from './views'

export const showDrafts = () => process.env.SHOW_DRAFTS === 'true'

export const getSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 2, overrideAccess: true })
})

function gradeView(g: Grade): GradeView {
  const tp = g.typicalProperties
  const hasProps = tp && (tp.tensileStrength || tp.yieldStrength || tp.elongation || tp.brinellHardness)
  return {
    id: g.id,
    slug: g.slug,
    name: g.name,
    order: g.order ?? 0,
    series: g.series || '',
    equivalent: g.equivalent || '',
    description: g.description || '',
    uses: g.uses || '',
    density: g.density,
    composition: (g.composition || []).map((c) => ({ element: c.element, value: c.value })),
    properties: hasProps
      ? {
          temper: tp?.temper || '',
          tensileStrength: tp?.tensileStrength || '',
          yieldStrength: tp?.yieldStrength || '',
          elongation: tp?.elongation || '',
          brinellHardness: tp?.brinellHardness || '',
          note: tp?.note || '',
        }
      : null,
  }
}

function calcView(p: Product): CalculatorView | null {
  const c = p.calculator
  if (!c || !c.shape || c.shape === 'none') return null
  const keys = ['thickness', 'width', 'length', 'diameter', 'side', 'acrossFlats', 'outerDiameter'] as const
  const ranges: CalculatorView['ranges'] = {}
  for (const k of keys) {
    const r = c[k]
    if (r && typeof r.min === 'number' && typeof r.max === 'number') {
      ranges[k] = { min: r.min, max: r.max, default: typeof r.default === 'number' ? r.default : null } as RangeView
    }
  }
  return { shape: c.shape as CalculatorView['shape'], ranges }
}

export function productView(p: Product): ProductView {
  const cat = typeof p.category === 'object' ? (p.category as Category) : null
  const categorySlug = cat?.slug || ''
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    order: p.order ?? 0,
    categorySlug,
    categoryName: cat?.name || '',
    href: `/products/${categorySlug}/${p.slug}`,
    images: (p.images || []).map((i) => toPic(i.image as Media, i.alt)).filter((x): x is Pic => Boolean(x)),
    specs: (p.specs || []).map((s) => ({ label: s.label, value: s.value })),
    sizeRanges: (p.sizeRanges || []).map((s) => ({
      label: s.label,
      min: s.min ?? null,
      max: s.max ?? null,
      unit: s.unit || 'mm',
      text: s.text || '',
    })),
    calculator: calcView(p),
    grades: (p.grades || []).filter((g): g is Grade => typeof g === 'object').map(gradeView),
    tempers: (p.tempers || []).map((t) => t.temper),
    applications: (p.applications || []).map((a) => ({ title: a.title, text: a.text, image: toPic(a.image as Media, a.title) })),
  }
}

/** All published products, in display order. Cached for the length of one request. */
export const getProducts = cache(async (): Promise<ProductView[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { published: { equals: true } },
    sort: 'order',
    limit: 500,
    depth: 2,
    pagination: false,
    overrideAccess: true,
  })
  return res.docs.map(productView)
})

export const getCategories = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', sort: 'order', limit: 100, pagination: false, overrideAccess: true })
  return res.docs.map((c) => ({ slug: c.slug, name: c.name }))
})

function blogView(b: BlogPost): BlogView {
  return {
    slug: b.slug,
    title: b.title,
    category: b.category,
    summary: b.summary,
    image: toPic(b.image as Media, b.title),
    publishedAt: b.publishedAt || null,
    status: b.status,
  }
}

export const getBlogPosts = cache(async (): Promise<BlogView[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'blog-posts',
    where: showDrafts() ? {} : { status: { equals: 'published' } },
    sort: ['-publishedAt', 'id'],
    limit: 200,
    depth: 1,
    pagination: false,
    overrideAccess: true,
  })
  return res.docs.map(blogView)
})

export async function getBlogPost(slug: string) {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'blog-posts',
    where: { and: [{ slug: { equals: slug } }, ...(showDrafts() ? [] : [{ status: { equals: 'published' as const } }])] },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const doc = res.docs[0]
  if (!doc) return null
  return { view: blogView(doc), content: doc.content }
}
