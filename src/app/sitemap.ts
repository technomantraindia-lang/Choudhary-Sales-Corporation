import type { MetadataRoute } from 'next'
import { getBlogPosts, getProducts } from '@/lib/data'
import { absUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([getProducts(), getBlogPosts()])
  const out: MetadataRoute.Sitemap = ['/', '/about', '/products', '/blogs', '/contact', '/privacy'].map((p) => ({ url: absUrl(p) }))
  for (const p of products) {
    out.push({ url: absUrl(p.href) })
    for (const g of p.grades) out.push({ url: absUrl(`${p.href}/${g.slug}`) })
  }
  for (const b of posts.filter((x) => x.status === 'published')) out.push({ url: absUrl(`/blogs/${b.slug}`), lastModified: b.publishedAt || undefined })
  return out
}
