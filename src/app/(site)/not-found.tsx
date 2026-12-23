import type { Metadata } from 'next'
import { Btn } from '@/components/Btn'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <section className="bg-navy dark page-hero" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
      <div className="wrap inner" style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start' }}>
        <p className="eyebrow light">Error 404</p>
        <h1>We could not find that page</h1>
        <p className="lead">The link may be old, or the product may have been renamed. Try the home page or browse our products.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Btn href="/" variant="red">Go to Home</Btn>
          <Btn href="/products" variant="ghost">View Products</Btn>
        </div>
      </div>
    </section>
  )
}
