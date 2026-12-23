// One program for both jobs: it writes the HTML files (Node) and makes them interactive (browser).
import React from 'react'
import '@/app/globals.css'
import HomePage from '@/app/(site)/page'
import AboutPage from '@/app/(site)/about/page'
import IndustriesPage from '@/app/(site)/industries/page'
import ProductsPage from '@/app/(site)/products/page'
import BlogsPage from '@/app/(site)/blogs/page'
import ArticlePage from '@/app/(site)/blogs/[slug]/page'
import ContactPage from '@/app/(site)/contact/page'
import PrivacyPage from '@/app/(site)/privacy/page'
import NotFound from '@/app/(site)/not-found'
import { ProductPageView } from '@/lib/productPage'
import { TopBar } from '@/components/TopBar'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { GsapAnimator } from '@/components/GsapAnimator'
import { QuotePopup } from '@/components/QuotePopup'
import { Preloader } from '@/components/Preloader'
import { data } from './shims/data'
import type { Route } from './links'

export function pathOf(r: Route) {
  if (r.page === 'home') return '/'
  if (r.page === 'product') return `/products/${r.category}/${r.product}`
  if (r.page === 'blog') return `/blogs/${r.slug}`
  return `/${r.page}`
}

async function pageOf(r: Route, q: Record<string, string>) {
  switch (r.page) {
    case 'home': return HomePage()
    case 'about': return AboutPage()
    case 'industries': return IndustriesPage()
    case 'products': return ProductsPage()
    case 'blogs': return BlogsPage()
    case 'contact': return ContactPage({ searchParams: Promise.resolve(q) })
    case 'privacy': return PrivacyPage()
    case 'blog': return ArticlePage({ params: Promise.resolve({ slug: r.slug }) })
    case 'product': return ProductPageView({ category: r.category, product: r.product, grade: r.grade })
    default: return <NotFound />
  }
}

export async function render(r: Route, q: Record<string, string> = {}) {
  ;(globalThis as any).__CSC_PATH__ = pathOf(r)
  const s = data().settings
  const c = s.company
  const phone = c.phones?.find((p) => p.phone === c.headerPhone) || c.phones?.[0]
  const page = await pageOf(r, q)
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Preloader />
      <GsapAnimator />
      <TopBar s={s} />
      <Header name={c.name} tagline={c.tagline || 'Dealers & Stockist'} phone={phone?.phone || ''} phoneTel={phone?.tel || ''} email={c.email} />
      <main id="main">{page}</main>
      <Footer s={s} />
      <QuotePopup token={""} whatsapp={c.whatsapp || '919974193165'} phone={phone?.phone || ''} phoneTel={phone?.tel || ''} email={c.email} />
    </>
  )
}
