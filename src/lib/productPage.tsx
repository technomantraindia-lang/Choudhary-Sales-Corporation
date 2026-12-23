import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { cardView, getProducts, getSettings } from './data'
import { absUrl } from './site'
import { breadcrumbLd } from './schema'
import { ProductDetail } from '@/components/ProductDetail'
import { JsonLd } from '@/components/JsonLd'

export async function loadProduct(category: string, product: string, grade?: string) {
  const products = await getProducts()
  const p = products.find((x) => x.categorySlug === category && x.slug === product)
  if (!p) notFound()
  let gradeSlug: string | null = null
  if (grade) {
    const g = p.grades.find((x) => x.slug === grade.toLowerCase())
    if (!g) notFound() // unknown grade for this product
    gradeSlug = g.slug
  }
  return { products, p, gradeSlug }
}

export async function productMetadata(category: string, product: string, grade?: string): Promise<Metadata> {
  const { p, gradeSlug } = await loadProduct(category, product, grade)
  const g = p.grades.find((x) => x.slug === gradeSlug)
  const title = g ? `${p.name} ${g.name}` : p.name
  const description = `${g?.description ? g.description + ' ' : ''}${p.description} Sizes, grades and enquiry from Choudhary Sales Corporation, Vadodara.`.slice(0, 300)
  const path = g ? `${p.href}/${g.slug}` : p.href
  const img = p.images[0]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: 'website', images: img ? [{ url: img.src, alt: img.alt }] : undefined },
  }
}

export async function ProductPageView({ category, product, grade }: { category: string; product: string; grade?: string }) {
  const { products, p, gradeSlug } = await loadProduct(category, product, grade)
  const s = await getSettings()
  const sameCat = products.filter((x) => x.categorySlug === p.categorySlug && x.slug !== p.slug)
  // Next products in the category after this one, wrapping around, so the list always has up to four.
  const idx = products.filter((x) => x.categorySlug === p.categorySlug).findIndex((x) => x.slug === p.slug)
  const ordered = [...sameCat.slice(idx), ...sameCat.slice(0, idx)].slice(0, 4)
  const g = p.grades.find((x) => x.slug === gradeSlug)
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: g ? `${p.name} ${g.name}` : p.name,
    description: g?.description || p.description,
    category: p.categoryName,
    image: p.images.map((i) => absUrl(i.src)),
    url: absUrl(g ? `${p.href}/${g.slug}` : p.href),
    brand: { '@type': 'Organization', name: s.company.name },
  }
  return (
    <>
      <JsonLd
        data={[
          productLd,
          breadcrumbLd([
            { name: 'Home', href: '/' },
            { name: 'Products', href: '/products' },
            { name: p.categoryName, href: `/products?metal=${p.categorySlug}` },
            { name: p.name, href: p.href },
          ]),
        ]}
      />
      <ProductDetail
        product={p}
        initialGrade={gradeSlug}
        related={ordered.map(cardView)}
        whatsapp={s.company.whatsapp || '919974193165'}
        allRefs={products.map((x) => ({ slug: x.slug, categorySlug: x.categorySlug }))}
      />
    </>
  )
}
