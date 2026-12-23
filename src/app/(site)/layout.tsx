import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import '../globals.css'
import { barlow, inter } from '../fonts'
import { getSettings } from '@/lib/data'
import { siteUrl } from '@/lib/site'
import { TopBar } from '@/components/TopBar'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { GsapAnimator } from '@/components/GsapAnimator'
import { QuotePopup } from '@/components/QuotePopup'
import { makeFormToken } from '@/lib/formToken'
import { Preloader } from '@/components/Preloader'
import { PRELOADER_ONCE } from '@/lib/preloaderOnce'

export const dynamic = 'force-dynamic'

export const viewport: Viewport = { themeColor: '#102868', width: 'device-width', initialScale: 1 }

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const name = s.company?.name || 'Choudhary Sales Corporation'
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${name} | Industrial metals in Vadodara`, template: `%s | ${name}` },
    description: `${name} supplies aluminium, stainless steel, mild steel, alloy steel, copper and brass from Vadodara, Gujarat. Dealers and stockist since ${s.company?.established || 2010}.`,
    openGraph: { siteName: name, locale: 'en_IN', type: 'website' },
    alternates: { canonical: '/' },
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  const c = s.company
  const phone = c.phones?.find((p) => p.phone === c.headerPhone) || c.phones?.[0]
  const ga = s.analyticsId?.trim()
  return (
    <html lang="en-IN" className={`${barlow.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_ONCE }} />
        <Preloader />
        <GsapAnimator />
        <TopBar s={s} />
        <Header name={c.name} tagline={c.tagline || 'Dealers & Stockist'} phone={phone?.phone || ''} phoneTel={phone?.tel || ''} email={c.email} />
        <main id="main">{children}</main>
        <Footer s={s} />
        <QuotePopup token={makeFormToken()} whatsapp={c.whatsapp || '919974193165'} phone={phone?.phone || ''} phoneTel={phone?.tel || ''} email={c.email} />
        {ga && /^[A-Za-z0-9-]+$/.test(ga) ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
          </>
        ) : null}
      </body>
    </html>
  )
}
