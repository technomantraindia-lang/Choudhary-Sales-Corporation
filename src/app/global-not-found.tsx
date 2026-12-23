/* eslint-disable @next/next/no-html-link-for-pages -- this page renders outside the normal layout, so a plain link is correct */
import type { Metadata } from 'next'
import './globals.css'
import { barlow, inter } from './fonts'

export const metadata: Metadata = { title: 'Page not found | Choudhary Sales Corporation', robots: { index: false } }

export default function GlobalNotFound() {
  return (
    <html lang="en-IN" className={`${barlow.variable} ${inter.variable}`}>
      <body>
        <main id="main" className="bg-navy dark page-hero" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
          <div className="wrap inner" style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start' }}>
            <p className="eyebrow light">Error 404</p>
            <h1>We could not find that page</h1>
            <p className="lead">The link may be old. Try the home page or browse our products.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a href="/" className="btn btn-red press">Go to Home</a>
              <a href="/products" className="btn btn-ghost press">View Products</a>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
