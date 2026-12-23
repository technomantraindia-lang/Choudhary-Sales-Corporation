import type { Metadata } from 'next'
import Link from 'next/link'
import { getBlogPosts, getSettings, toPic } from '@/lib/data'
import { makeFormToken } from '@/lib/formToken'
import type { Media } from '@/payload-types'
import Image from 'next/image'
import { HeroVideo, type VideoSource } from '@/components/HeroVideo'
import { MetalMarquee } from '@/components/MetalMarquee'
import { HeroHeadingSlider } from '@/components/HeroHeadingSlider'
import { IndustriesSection } from '@/components/IndustriesSection'
import { ProcessSection } from '@/components/ProcessSection'
import { Btn } from '@/components/Btn'
import { Icon } from '@/components/Icon'
import { Pic } from '@/components/Pic'
import { QuoteSection } from '@/components/QuoteSection'
import { JsonLd } from '@/components/JsonLd'
import { localBusinessLd } from '@/lib/schema'
import styles from '@/components/home.module.css'

export const metadata: Metadata = {
  title: { absolute: 'Choudhary Sales Corporation | Aluminium, stainless steel, copper and brass in Vadodara' },
  alternates: { canonical: '/' },
}

const METAL_TILES = [
  { name: 'Aluminium', img: '/metals/aluminium.jpg', href: '/products?metal=aluminium' },
  { name: 'Stainless Steel', img: '/metals/stainless-steel.jpg', href: '/products?metal=stainless-steel' },
  { name: 'Mild Steel', img: '/metals/mild-steel.jpg', href: '/products?metal=mild-alloy-steel&q=mild' },
  { name: 'Alloy Steel', img: '/metals/alloy-steel.jpg', href: '/products?metal=mild-alloy-steel&q=alloy' },
  { name: 'Copper', img: '/metals/copper.jpg', href: '/products?metal=copper-brass&q=copper' },
  { name: 'Brass', img: '/metals/brass.jpg', href: '/products?metal=copper-brass&q=brass' },
]

const FEATURED_PRODUCTS = [
  { name: 'Sheets & Plates', img: '/products/sheets-plates.jpg', href: '/products/stainless-steel/sheets-plates' },
  { name: 'Round Bars', img: '/products/round-bars.jpg', href: '/products/stainless-steel/round-bar' },
  { name: 'Flat Bars', img: '/products/flat-bars.jpg', href: '/products/stainless-steel/flat-bar' },
  { name: 'Square Bars', img: '/products/square-bars.jpg', href: '/products/stainless-steel/square-bar' },
  { name: 'Hexagonal Bars', img: '/products/hex-bars.jpg', href: '/products/stainless-steel/hex-bar' },
  { name: 'Pipes & Tubes', img: '/products/pipes-tubes.jpg', href: '/products/stainless-steel/pipes-tubes' },
  { name: 'Coils & Strips', img: '/products/coils-strips.jpg', href: '/products/aluminium/coil' },
  { name: 'Angles & Channels', img: '/products/angles-channels.jpg', href: '/products/stainless-steel/channel-angle' },
]

// The built-in hero film. Large, sharp screens get the 4K file; everyone else gets the lighter Full HD one.
const HERO_FILM: VideoSource[] = [
  { src: '/brand/hero-products-4k.mp4', type: 'video/mp4', media: '(min-width: 1921px), (min-width: 1200px) and (min-resolution: 2dppx)' },
  { src: '/brand/hero-products-hd.mp4', type: 'video/mp4' },
]

export default async function HomePage() {
  const [s, posts] = await Promise.all([getSettings(), getBlogPosts()])
  const h = s.home!
  const c = s.company

  const latest = posts.slice(0, 3)
  const vm = typeof h.heroVideo === 'object' && h.heroVideo?.url ? (h.heroVideo as Media) : null
  const video: VideoSource[] = vm
    ? [{ src: vm.url as string, type: vm.mimeType === 'video/webm' ? 'video/webm' : 'video/mp4' }]
    : HERO_FILM
  const videoPoster = toPic(h.heroVideoPoster as Media | number | null | undefined)

  return (
    <>
      <JsonLd data={localBusinessLd(s)} />

      {/* 1. Hero: full-width banner with a film of the product range in the background (overridable in Payload admin). */}
      <section className={`dark ${styles.hero}`} data-hero="">
        <HeroVideo sources={video} poster={videoPoster?.src ?? (vm ? '/brand/hero-metal.jpg' : '/brand/hero-products.jpg')} builtIn={!vm} />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={`wrap ${styles.heroIn}`}>
          <div className={styles.heroCopy} data-hero-copy="">
            <HeroHeadingSlider
              firstLine1={h.heroLine1}
              firstLine2={h.heroLine2}
              firstLine3={h.heroAccent}
              firstSub={h.heroText}
            />
            <div className={`in ${styles.heroBtns}`} style={{ animationDelay: '0.34s' }}>
              <Btn href="/products" variant="red">{h.heroPrimaryLabel || 'Explore Products'}</Btn>
              <Btn href="/contact" variant="ghost">{h.heroSecondaryLabel || 'Request a Quote'}</Btn>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust bar + company intro */}
      <section className={styles.trustBar} aria-label="Why choose us">
        <ul className={`wrap ${styles.trustList}`} data-cards="">
          {[
            { icon: 'calendar', text: `Established ${c.established}` },
            { icon: 'layers', text: 'Quality Materials' },
            { icon: 'tag', text: 'Competitive Pricing' },
            { icon: 'truck', text: 'Timely Delivery' },
          ].map((t) => (
            <li key={t.text} className={styles.trustItem}>
              <Icon name={t.icon} size={34} strokeWidth={1.6} />
              <span>{t.text}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <div className={`wrap ${styles.intro}`}>
          <div className={styles.introPic} data-clip="">
            <Image src="/brand/warehouse.jpg" alt="Aisles of aluminium, stainless steel and copper stock in our warehouse" fill sizes="(max-width: 900px) 100vw, 560px" quality={90} className={styles.introImg} data-parallax="14" />
            <span className={styles.introTag}>Since {c.established}</span>
          </div>
          <div className={`rvr ${styles.introCopy}`}>
            <h2 className={styles.introTitle}>
              Built on Quality.
              <br />
              Driven by <span className={styles.introAccent}>Trust.</span>
            </h2>
            <p>
              Choudhary Sales Corporation is an established industrial metal supplier based in {c.city || 'Vadodara, Gujarat'}. We supply aluminium, stainless steel, mild steel, alloy steel, copper and brass to manufacturers, fabricators and engineering industries.
            </p>
            <ul className={styles.introFacts}>
              {s.founder?.name ? (
                <li><Icon name="user" size={26} strokeWidth={1.6} /><span>Founded by {s.founder.name}</span></li>
              ) : null}
              <li><Icon name="pin" size={26} strokeWidth={1.6} /><span>{c.city || 'Vadodara, Gujarat, India'}</span></li>
            </ul>
            <div>
              <Btn href="/about" variant="red">Discover Our Company</Btn>
            </div>
          </div>
        </div>
      </section>

      <MetalMarquee />

      {/* 3. Explore our metal range: six photo tiles linking to the product list */}
      <section className={styles.range} aria-labelledby="range-title">
        <div className={`wrap ${styles.rangeWrap}`}>
          <div className={styles.rangeTop}>
            <div className={styles.rangeTitleBox}>
              <h2 id="range-title" data-split="" className={styles.rangeTitle}>
                Explore Our Metal <span className={styles.rangeAccent}>Range</span>
              </h2>
              <span className={`line ${styles.rangeRule}`} aria-hidden="true" />
            </div>
            <p className={`rv ${styles.rangeLead}`}>Quality metals for diverse industrial applications.</p>
          </div>
          <ul className={styles.metalGrid} data-cards="">
            {METAL_TILES.map((m, i) => (
              <li key={m.name} className={styles.metalLi}>
                <Link href={m.href} className={styles.metalTile} style={{ ['--i' as string]: i }} aria-label={`${m.name}: view products`}>
                  <Image src={m.img} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1240px) 50vw, 400px" quality={90} className={styles.metalImg} />
                  <span className={styles.metalShade} aria-hidden="true" />
                  <span className={styles.metalShine} aria-hidden="true" />
                  <span className={styles.metalLabel}>
                    <span className={styles.metalName}>{m.name}<span className={styles.metalBar} aria-hidden="true" /></span>
                    <span className={styles.metalGo} aria-hidden="true"><Icon name="arrow" size={20} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.rangeBtn}>
            <Btn href="/products" variant="white">View All Products</Btn>
          </div>
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className={styles.feat} aria-labelledby="featured-title">
        <div className={`wrap ${styles.featWrap}`}>
          <div className={styles.featTop}>
            <div className={styles.featTitleBox}>
              <h2 id="featured-title" data-split="" className={styles.featTitle}>
                Featured <span className={styles.featAccent}>Products</span>
              </h2>
              <span className={`line ${styles.featRule}`} aria-hidden="true" />
            </div>
            <p className={`rv ${styles.featLead}`}>Explore metal products by shape and application.</p>
          </div>
          <ul className={styles.featGrid} data-cards="">
            {FEATURED_PRODUCTS.map((p) => (
              <li key={p.name} className={styles.featLi}>
                <Link href={p.href} className={styles.featCard}>
                  <span className={styles.featImgWrap}>
                    <Image
                      src={p.img}
                      alt={p.name}
                      fill
                      sizes="(max-width: 520px) 100vw, (max-width: 980px) 50vw, 290px"
                      quality={90}
                      className={styles.featImg}
                    />
                  </span>
                  <span className={styles.featBody}>
                    <span className={styles.featName}>{p.name}</span>
                    <span className={styles.featArrow} aria-hidden="true">
                      <Icon name="arrow" size={18} strokeWidth={2.2} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className={styles.featBtnWrap}>
            <Link href="/products" className={`press ${styles.featBtn}`}>
              Explore All Products
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Why Choose CSC */}
      <section className={`dark ${styles.whySec}`} data-expand="" aria-labelledby="why-title">
        <div className={styles.whyBg} aria-hidden="true">
          <Image
            src="/brand/why-csc-steel.jpg"
            alt=""
            fill
            sizes="100vw"
            quality={90}
            className={styles.whyBgImg}
            data-parallax="22"
          />
          <div className={styles.whyBgShade} />
        </div>
        <div className={`wrap ${styles.whyWrap}`}>
          <div className={styles.whyContent}>
            <div className={styles.whyHead}>
              <h2 id="why-title" data-split="" className={styles.whyTitle}>
                Why Choose <span className={styles.whyAccent}>CSC</span>?
              </h2>
              <span className={`line ${styles.whyRule}`} aria-hidden="true" />
              <p className={`rv ${styles.whySub}`}>
                The right material. The right price. Reliable service.
              </p>
            </div>
            <div className={styles.whyGrid}>
              <div className={`rv ${styles.whyItem}`}>
                <span className={styles.whyIco} aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
                    <path d="M32 10 54 21 32 32 10 21Z" />
                    <path d="M10 32 32 43 54 32" stroke="var(--red)" />
                    <path d="M10 43 32 54 54 43" />
                  </svg>
                </span>
                <div className={styles.whyText}>
                  <h3>Quality Materials</h3>
                  <p>A focus on consistent material quality.</p>
                </div>
              </div>
              <div className={`rv ${styles.whyItem}`}>
                <span className={styles.whyIco} aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
                    <path d="M32 8 44 14.5 32 21 20 14.5Z" stroke="var(--red)" />
                    <path d="M20 14.5v13l12 6.5 12-6.5v-13" stroke="var(--red)" />
                    <path d="M32 21v13" stroke="var(--red)" />
                    <path d="M20 34 32 40.5 20 47 8 40.5Z" />
                    <path d="M8 40.5v13L20 60l12-6.5v-13" />
                    <path d="M20 47v13" />
                    <path d="M44 34 56 40.5 44 47 32 40.5Z" />
                    <path d="M32 40.5v13L44 60l12-6.5v-13" />
                    <path d="M44 47v13" />
                  </svg>
                </span>
                <div className={styles.whyText}>
                  <h3>Dependable Sourcing</h3>
                  <p>Reliable sourcing for diverse industrial requirements.</p>
                </div>
              </div>
              <div className={`rv ${styles.whyItem}`}>
                <span className={styles.whyIco} aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
                    <path d="M35 12H52V29L28 53 11 36Z" />
                    <circle cx="43.5" cy="20.5" r="3" />
                    <path d="M23.5 30h9m-9 5h9m-4.5-5c2.2 0 4 1.5 4 3.5s-1.8 3.5-4 3.5h-2l5.5 6" stroke="var(--red)" strokeWidth="2.4" />
                  </svg>
                </span>
                <div className={styles.whyText}>
                  <h3>Competitive Pricing</h3>
                  <p>Fair pricing for your project needs.</p>
                </div>
              </div>
              <div className={`rv ${styles.whyItem}`}>
                <span className={styles.whyIco} aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
                    <path d="M20 22h22v22H20" />
                    <path d="M42 28h9l7 8v8h-4" />
                    <circle cx="28" cy="46" r="4.5" />
                    <circle cx="49" cy="46" r="4.5" />
                    <path d="M32.5 44h12" />
                    <path d="M18 28H8m8 6H5m11 6h-6" stroke="var(--red)" />
                  </svg>
                </span>
                <div className={styles.whyText}>
                  <h3>Timely Delivery</h3>
                  <p>Dependable service that supports your operations.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Industries We Serve (GSAP animated) */}
      <IndustriesSection />

      {/* 7. How We Work (GSAP animated) */}
      <ProcessSection steps={h.steps || []} />

      {/* 8. Latest articles */}
      {latest.length ? (
        <section className={styles.blogSec} aria-labelledby="blogs-title">
          <div className={`wrap ${styles.blogWrap}`}>
            <div className={styles.blogTop}>
              <div className={styles.blogTitleBox}>
                <h2 id="blogs-title" data-split="" className={styles.blogTitle}>
                  Latest <span className={styles.blogAccent}>Insights</span>
                </h2>
                <span className={`line ${styles.blogRule}`} aria-hidden="true" />
              </div>
              <Link href="/blogs" className={`rv press ${styles.blogAllBtn}`}>
                View All Articles <Icon name="arrow" size={16} strokeWidth={2.2} />
              </Link>
            </div>
            <div className={styles.blogGrid} data-cards="">
              {latest.map((b) => (
                <article key={b.slug} className={styles.blogLi}>
                  <Link href={`/blogs/${b.slug}`} className={styles.blogCard}>
                    <span className={styles.blogImgWrap}>
                      <Pic pic={b.image} alt={b.title} sizes="(max-width: 640px) 100vw, 400px" />
                      <span className={styles.blogBadge}>{b.category}</span>
                    </span>
                    <span className={styles.blogBody}>
                      <span className={styles.blogCardTitle}>{b.title}</span>
                      <span className={styles.blogGo}>
                        Read article <Icon name="arrow" size={16} strokeWidth={2.2} />
                      </span>
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <QuoteSection
        token={makeFormToken()}
        whatsapp={c.whatsapp || '919974193165'}
        phone={c.phones?.find((p) => p.phone === c.headerPhone)?.phone || '+91 97127 53644'}
        phoneTel={c.phones?.find((p) => p.phone === c.headerPhone)?.tel || '+919712753644'}
        email={c.email || 'choudharysalesbaroda@gmail.com'}
        location="Makarpura GIDC, Vadodara, Gujarat"
      />
    </>
  )
}
