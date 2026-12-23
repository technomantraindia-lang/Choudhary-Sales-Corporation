import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getSettings } from '@/lib/data'
import { waLink } from '@/lib/site'
import { Icon } from '@/components/Icon'
import styles from '@/components/industries.module.css'

export const metadata: Metadata = {
  title: 'Industries We Serve',
  description:
    'Choudhary Sales Corporation supplies aluminium, stainless steel, mild steel, alloy steel, copper and brass to engineering, automotive, fabrication, machinery, electrical and process industries.',
  alternates: { canonical: '/industries' },
}

const INDUSTRIES = [
  {
    tag: 'Precision',
    title: 'Engineering & Machining',
    desc: 'High-accuracy round bars, hex bars, flat bars and plates for CNC machining, tooling, jigs, fixtures and precision assemblies.',
    img: '/industries/engineering.jpg',
    href: '/products?metal=aluminium',
    metals: [
      { label: 'Aluminium', href: '/products?metal=aluminium' },
      { label: 'Alloy Steel', href: '/products?metal=mild-alloy-steel&q=alloy' },
      { label: 'Stainless Steel', href: '/products?metal=stainless-steel' },
    ],
  },
  {
    tag: 'Mobility',
    title: 'Automotive & EV Components',
    desc: 'Lightweight aluminium sheets, corrosion-resistant stainless tubes and brass rods engineered for automotive and EV sub-assemblies.',
    img: '/products/sheets-plates.jpg',
    href: '/products?metal=stainless-steel',
    metals: [
      { label: 'Aluminium', href: '/products?metal=aluminium' },
      { label: 'Stainless Steel', href: '/products?metal=stainless-steel' },
      { label: 'Brass', href: '/products?metal=copper-brass&q=brass' },
    ],
  },
  {
    tag: 'Structural',
    title: 'Fabrication & Heavy Structures',
    desc: 'Durable plates, angles, channels, square bars and coils for sheet-metal fabrication, frames, enclosures and industrial sheds.',
    img: '/industries/fabrication.jpg',
    href: '/products?metal=mild-alloy-steel&q=mild',
    metals: [
      { label: 'Mild Steel', href: '/products?metal=mild-alloy-steel&q=mild' },
      { label: 'Stainless Steel', href: '/products?metal=stainless-steel' },
      { label: 'Aluminium', href: '/products?metal=aluminium' },
    ],
  },
  {
    tag: 'Heavy Duty',
    title: 'Industrial Machinery & Pumps',
    desc: 'High-strength alloy steel shafts, seamless pipes, forged blocks and corrosion-proof bars built for continuous plant operations.',
    img: '/products/alloy-steel-3d.jpg',
    href: '/products?metal=mild-alloy-steel&q=alloy',
    metals: [
      { label: 'Alloy Steel', href: '/products?metal=mild-alloy-steel&q=alloy' },
      { label: 'Stainless Steel', href: '/products?metal=stainless-steel' },
      { label: 'Copper', href: '/products?metal=copper-brass&q=copper' },
    ],
  },
  {
    tag: 'Conductivity',
    title: 'Electrical & Power Distribution',
    desc: 'High-conductivity copper busbars, rods, brass terminals and aluminium strips tailored for switchgear, panels and transformers.',
    img: '/products/copper-3d.jpg',
    href: '/products?metal=copper-brass&q=copper',
    metals: [
      { label: 'Copper', href: '/products?metal=copper-brass&q=copper' },
      { label: 'Brass', href: '/products?metal=copper-brass&q=brass' },
      { label: 'Aluminium', href: '/products?metal=aluminium' },
    ],
  },
  {
    tag: 'Process',
    title: 'Oil, Gas & Process Plants',
    desc: 'Seamless SS pipes, weld-neck flanges, fittings and valves built to withstand pressure, temperature and harsh chemical environments.',
    img: '/products/fittings-3d.jpg',
    href: '/products?metal=stainless-steel',
    metals: [
      { label: 'Stainless Steel', href: '/products?metal=stainless-steel' },
      { label: 'Alloy Steel', href: '/products?metal=mild-alloy-steel&q=alloy' },
      { label: 'Copper', href: '/products?metal=copper-brass&q=copper' },
    ],
  },
]

export default async function IndustriesPage() {
  const s = await getSettings()
  const wa = waLink(
    s.company.whatsapp || '919974193165',
    'Hello Choudhary Sales Corporation, I need industrial metal supply for my project.',
  )

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero} data-hero="" aria-label="Industries We Serve banner">
        <div className={styles.heroMedia} aria-hidden="true">
          <Image src="/brand/hero-metal.jpg" alt="" className={styles.heroImg} data-hero-media="" width={1344} height={756} sizes="100vw" quality={90} priority fetchPriority="high" />
          <div className={styles.heroScrim} />
        </div>
        <div className={`wrap ${styles.heroInner}`} data-hero-copy="" data-hero-in="">
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Industries</span>
          </nav>
          <div className={styles.heroTitleRow}>
            <span className={styles.heroBar} aria-hidden="true" />
            <h1 className={styles.heroTitle}>Industries We Serve</h1>
          </div>
          <p className={styles.heroSub}>
            Reliable industrial metal solutions across engineering, automotive, fabrication, machinery, electrical and process sectors.
          </p>
        </div>
      </section>

      {/* Industry Cards Grid */}
      <section className={`wrap ${styles.gridSec}`}>
        <div className={styles.grid} data-cards="">
          {INDUSTRIES.map((item) => (
            <article key={item.title} className={styles.card}>
              <div className={styles.cardMedia}>
                <Image src={item.img} alt={item.title} width={1344} height={756} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" quality={90} />
                <span className={styles.cardTag}>{item.tag}</span>
              </div>
              <div className={styles.cardBody}>
                <h2>{item.title}</h2>
                <p>{item.desc}</p>
                <div className={styles.metalLinks}>
                  {item.metals.map((m) => (
                    <Link key={m.label} href={m.href} className={styles.metalChip}>
                      {m.label}
                    </Link>
                  ))}
                </div>
                <div className={styles.cardBtns}>
                  <Link href={item.href} className={`btn ${styles.btnOutline}`} data-gsap-btn>
                    <span>View Products</span>
                  </Link>
                  <Link href="/contact" className={`btn ${styles.btnRed}`} data-gsap-btn>
                    <span>Enquire</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className={`wrap ${styles.ctaWrap}`}>
        <div className={styles.ctaBand}>
          <div className={styles.ctaLeft}>
            <span className={styles.ctaBar} aria-hidden="true" />
            <h2 data-split="">Need material for your industry project?</h2>
          </div>
          <div className={styles.ctaBtns}>
            <Link href="/contact" className={`btn ${styles.ctaRed}`} data-gsap-btn>
              <span>Send enquiry</span>
              <Icon name="arrow" size={16} />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${styles.ctaGhost}`}
              data-gsap-btn
            >
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
