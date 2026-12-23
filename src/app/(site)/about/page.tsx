import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getProducts, getSettings } from '@/lib/data'
import { waLink } from '@/lib/site'
import { Icon } from '@/components/Icon'
import styles from '@/components/about.module.css'

export const metadata: Metadata = {
  title: 'About us',
  description:
    'Choudhary Sales Corporation is an industrial metal supplier in Vadodara, Gujarat, serving manufacturers, fabricators and engineering companies since 2010.',
  alternates: { canonical: '/about' },
}

const SERVE_ITEMS = [
  { label: 'Manufacturers', icon: 'factory' },
  { label: 'Fabricators', icon: 'gear' },
  { label: 'Engineering companies', icon: 'helmet' },
  { label: 'Industrial buyers', icon: 'users' },
] as const

const FORMULA_ITEMS = [
  {
    title: 'QUALITY OF GOODS',
    text: 'Material that matches the grade and specification you order.',
    icon: 'shieldCheck',
  },
  {
    title: 'QUICK SERVICE',
    text: 'Fast answers on price and availability, and timely delivery.',
    icon: 'fastTruck',
  },
  {
    title: 'HONESTY',
    text: 'Clear information, so that business relationships last.',
    icon: 'handshake',
  },
] as const

const METAL_FAMILIES = [
  { label: 'ALUMINIUM', img: '/metals/aluminium.jpg', href: '/products?metal=aluminium' },
  { label: 'STAINLESS STEEL', img: '/metals/stainless-steel.jpg', href: '/products?metal=stainless-steel' },
  { label: 'MILD STEEL', img: '/metals/mild-steel.jpg', href: '/products?metal=mild-alloy-steel&q=mild' },
  { label: 'ALLOY STEEL', img: '/metals/alloy-steel.jpg', href: '/products?metal=mild-alloy-steel&q=alloy' },
  { label: 'COPPER', img: '/metals/copper.jpg', href: '/products?metal=copper-brass&q=copper' },
  { label: 'BRASS', img: '/metals/brass.jpg', href: '/products?metal=copper-brass&q=brass' },
] as const

function RedLineIcon({ name }: { name: string }) {
  if (name === 'factory') {
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 24V12l7 4v-4l7 4V6h5v18H3z" />
        <path d="M8 20h1M13 20h1M18 20h1" />
      </svg>
    )
  }
  if (name === 'gear') {
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="14" cy="14" r="4" />
        <path d="M14 3v3M14 22v3M3 14h3M22 14h3M6.2 6.2l2.1 2.1M19.7 19.7l2.1 2.1M6.2 21.8l2.1-2.1M19.7 8.3l2.1-2.1" />
      </svg>
    )
  }
  if (name === 'helmet') {
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 18a9 9 0 0 1 18 0" />
        <path d="M14 9v9M10 10.5l-1 7.5M18 10.5l1 7.5" />
        <path d="M3 18h22v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2z" />
      </svg>
    )
  }
  if (name === 'users') {
    return (
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="14" cy="9" r="3.5" />
        <path d="M8 22c0-3.3 2.7-6 6-6s6 2.7 6 6" />
        <circle cx="6.5" cy="11.5" r="2.5" />
        <path d="M2.5 22c0-2.5 1.7-4.5 4-5" />
        <circle cx="21.5" cy="11.5" r="2.5" />
        <path d="M25.5 22c0-2.5-1.7-4.5-4-5" />
      </svg>
    )
  }
  if (name === 'shieldCheck') {
    return (
      <svg viewBox="0 0 48 48" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M24 5l15 6v12c0 10.2-6.5 16.9-15 20-8.5-3.1-15-9.8-15-20V11l15-6z" />
        <path d="M17.5 24.5l4.8 4.8 9.2-9.6" />
      </svg>
    )
  }
  if (name === 'fastTruck') {
    return (
      <svg viewBox="0 0 60 48" width="56" height="46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 16h12M6 23h9M2 30h10" />
        <rect x="19" y="10" width="21" height="22" rx="2" />
        <path d="M40 16h9l7 7v9H40V16z" />
        <circle cx="26" cy="34" r="4" fill="#eef1f5" />
        <circle cx="48" cy="34" r="4" fill="#eef1f5" />
      </svg>
    )
  }
  // handshake
  return (
    <svg viewBox="0 0 56 48" width="52" height="46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l8-8 9 7 7-6 10 8 7-7 7 7-10 11-9-7-5 5-8-6-7 6L4 20z" />
      <path d="M19 29l5 4M24 25l6 5M29 21l6 5" />
    </svg>
  )
}

export default async function AboutPage() {
  const [s, products] = await Promise.all([getSettings(), getProducts()])
  const c = s.company
  const f = s.founder
  const established = c.established || 2010
  const metalCount = s.home?.metalFamilies || 6
  const founderName = (f?.name || 'KHETARAM CHOUDHARY').toUpperCase()
  const wa = waLink(
    c.whatsapp || '919974193165',
    'Hello Choudhary Sales Corporation, I would like to enquire about industrial metals.',
  )

  return (
    <div className={styles.page}>
      {/* 1. Dark Navy Hero Banner */}
      <section className={styles.hero} data-hero="" aria-label="About us banner">
        <div className={styles.heroMedia} aria-hidden="true">
          <Image src="/products/coils-strips.jpg" alt="" className={styles.heroImgCoil} data-hero-media="" width={1344} height={756} sizes="34vw" quality={90} />
          <Image src="/products/sheets-plates.jpg" alt="" className={styles.heroImgPlate} data-hero-media="" width={1344} height={756} sizes="42vw" quality={90} />
          <Image src="/products/round-bars.jpg" alt="" className={styles.heroImgRod} data-hero-media="" width={1344} height={756} sizes="(max-width: 640px) 55vw, 34vw" quality={90} priority />
          <div className={styles.heroScrim} />
        </div>

        <div className={`wrap ${styles.heroInner}`} data-hero-copy="" data-hero-in="">
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">About</span>
          </nav>

          <div className={styles.heroTitleRow}>
            <span className={styles.heroAccentBar} aria-hidden="true" />
            <h1 className={styles.heroTitle}>
              <span>BUILT ON QUALITY.</span>
              <span>DRIVEN BY TRUST.</span>
            </h1>
          </div>

          <p className={styles.heroSub}>
            Industrial metal solutions from Vadodara since {established}.
          </p>
        </div>
      </section>

      {/* 2. WHO WE ARE + 3 Stats Strip */}
      <section className={styles.whoSec}>
        <div className="wrap">
          <div className={styles.whoGrid}>
            <div className={`rvl ${styles.whoPhotoWrap}`}>
              <div className={styles.whoPhoto}>
                <Image src="/brand/hero-metal.jpg" alt="Industrial metal pipes, plates, round bars, copper and brass stock" data-parallax="12" width={1344} height={756} sizes="(max-width: 900px) 100vw, 620px" quality={90} />
              </div>
              <span className={styles.whoSlash} aria-hidden="true" />
            </div>

            <div className={`rvr ${styles.whoCopy}`}>
              <p className={styles.eyebrowLine}>
                <span>WHO WE ARE</span>
                <span className={styles.eyebrowRule} aria-hidden="true" />
              </p>
              <p className={styles.whoText}>
                <strong>Choudhary Sales Corporation</strong> supplies aluminium, stainless steel, mild steel,
                alloy steel, copper and brass to manufacturers, fabricators and engineering companies. Based
                in Vadodara, Gujarat, we focus on material quality, competitive pricing, dependable sourcing
                and timely delivery.
              </p>
            </div>
          </div>

          <div className={styles.statsBar}>
            <div className={`rv ${styles.statItem}`}>
              <strong className={styles.statNum} data-count="">{established}</strong>
              <span className={styles.statLabel}>Established</span>
            </div>
            <div className={`rv ${styles.statItem}`}>
              <strong className={styles.statNum} data-count="">{metalCount}</strong>
              <span className={styles.statLabel}>Metal families</span>
            </div>
            <div className={`rv ${styles.statItem}`}>
              <strong className={styles.statNum} data-count="">{products.length}</strong>
              <span className={styles.statLabel}>Products listed</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUNDER Dark Navy Band */}
      <section className={styles.founderSec}>
        <div className={styles.founderMedia} aria-hidden="true">
          <Image src="/products/sheets-plates.jpg" alt="" className={styles.founderImgPlate} width={1344} height={756} sizes="34vw" quality={90} />
          <Image src="/products/round-bars.jpg" alt="" className={styles.founderImgRod} width={1344} height={756} sizes="40vw" quality={90} />
          <div className={styles.founderScrim} />
        </div>

        <div className={`wrap ${styles.founderInner}`}>
          <div className={`rvl ${styles.founderLeft}`}>
            <p className={styles.founderEyebrow}>
              <span className={styles.founderEyebrowRule} aria-hidden="true" />
              <span>FOUNDER</span>
            </p>
            <h2 className={styles.founderName}>{founderName}</h2>
            <p className={styles.founderRole}>Founder, {c.name}</p>
          </div>

          <span className={styles.founderDivider} aria-hidden="true" />

          <p className={styles.founderQuote} data-words="">
            Since {established}, our objective has been to build long-term business relationships through
            reliable service.
          </p>
        </div>
      </section>

      {/* 4. OUR PURPOSE + WHO WE SERVE */}
      <section className={styles.purposeSec}>
        <div className={`wrap ${styles.purposeGrid}`}>
          <div className={`rvl ${styles.purposeLeft}`}>
            <p className={styles.eyebrowLine}>
              <span>OUR PURPOSE</span>
            </p>
            <h2 className={styles.purposeTitle}>
              <span>RIGHT MATERIAL.</span>
              <span>RIGHT PRICE.</span>
              <span className={styles.purposeRed}>RELIABLE SERVICE.</span>
            </h2>
          </div>

          <span className={styles.purposeDivider} aria-hidden="true" />

          <div className={`rvr ${styles.serveRight}`}>
            <p className={styles.eyebrowLine}>
              <span>WHO WE SERVE</span>
              <span className={styles.eyebrowRule} aria-hidden="true" />
            </p>
            <ul className={styles.serveList} data-cards="">
              {SERVE_ITEMS.map((item) => (
                <li key={item.label} className={styles.serveItem}>
                  <span className={styles.serveIco}>
                    <RedLineIcon name={item.icon} />
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. OUR FORMULA FOR GOOD BUSINESS (Brushed Silver Band) */}
      <section className={styles.formulaSec}>
        <div className={`wrap ${styles.formulaInner}`}>
          <p className={styles.formulaEyebrow}>
            <span>OUR FORMULA FOR GOOD BUSINESS</span>
            <span className={styles.formulaLine} aria-hidden="true" />
          </p>

          <div className={styles.formulaGrid} data-cards="">
            {FORMULA_ITEMS.map((item) => (
              <div key={item.title} className={styles.formulaItem}>
                <span className={styles.formulaIco}>
                  <RedLineIcon name={item.icon} />
                </span>
                <div className={styles.formulaText}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SIX METAL FAMILIES. ONE SUPPLIER. (3x2 Photo Grid) */}
      <section className={styles.metalsSec}>
        <div className="wrap">
          <p className={styles.eyebrowLine}>
            <span>SIX METAL FAMILIES. ONE SUPPLIER.</span>
            <span className={styles.eyebrowRule} aria-hidden="true" />
          </p>

          <div className={styles.metalsGrid} data-cards="">
            {METAL_FAMILIES.map((m) => (
              <Link key={m.label} href={m.href} className={styles.metalCard} data-gsap-btn>
                <Image src={m.img} alt={m.label} className={styles.metalImg} width={1344} height={756} sizes="(max-width: 900px) 50vw, 300px" quality={90} />
                <span className={styles.metalShade} aria-hidden="true" />
                <span className={styles.metalLabel}>{m.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bottom Crimson Red CTA Bar */}
      <section className={styles.ctaBar}>
        <div className={styles.ctaSlash} aria-hidden="true" />
        <div className={`wrap ${styles.ctaBarIn}`}>
          <h2 className={styles.ctaTitle} data-split="">TELL US THE METAL, GRADE AND SIZE YOU NEED</h2>
          <div className={styles.ctaBtns}>
            <Link href="/contact" className={`btn ${styles.ctaWhite}`} data-gsap-btn>
              <span>Send enquiry</span>
              <Icon name="arrow" size={16} />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${styles.ctaNavy}`}
              data-gsap-btn
            >
              <span>WhatsApp us</span>
              <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
