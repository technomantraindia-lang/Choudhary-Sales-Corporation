'use client'

import Link from 'next/link'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="bg-navy dark page-hero" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
      <div className="wrap inner" style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start' }}>
        <p className="eyebrow light">Something went wrong</p>
        <h1>This page could not load</h1>
        <p className="lead">Please try again. If the problem stays, call us and we will help you directly.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-red press" onClick={() => reset()}>Try again</button>
          <Link href="/" className="btn btn-ghost press">Go to Home</Link>
          <Link href="/products" className="btn btn-ghost press">View Products</Link>
        </div>
      </div>
    </section>
  )
}
