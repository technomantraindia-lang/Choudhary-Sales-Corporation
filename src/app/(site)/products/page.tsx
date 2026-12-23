import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { buildGradeFinder, cardView, getCategories, getProducts } from '@/lib/data'
import { ProductsBrowser } from '@/components/ProductsBrowser'
import { SectionHead } from '@/components/SectionHead'
import { EnquiryBand } from '@/components/EnquiryBand'
import styles from '@/components/products.module.css'

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ metal?: string }> }): Promise<Metadata> {
  const { metal } = await searchParams
  const cats = await getCategories()
  const cat = cats.find((c) => c.slug === metal)
  return {
    title: cat ? `${cat.name} products` : 'All products',
    description: cat
      ? `${cat.name} supplied by Choudhary Sales Corporation, Vadodara. Browse forms, sizes and grades, then send an enquiry.`
      : 'Browse aluminium, stainless steel, copper, brass, mild steel and alloy steel products from Choudhary Sales Corporation, Vadodara. Search by name or grade.',
    alternates: { canonical: cat ? `/products?metal=${cat.slug}` : '/products' },
  }
}

export default async function ProductsPage() {
  const [products, cats] = await Promise.all([getProducts(), getCategories()])
  const cards = products.map(cardView)
  const categories = cats.map((c) => ({ ...c, count: products.filter((p) => p.categorySlug === c.slug).length }))
  const { cols, rows } = buildGradeFinder(products, 'aluminium')

  return (
    <>
      <section className={styles.hero} data-hero="" aria-label="Products banner">
        <div className={styles.heroMedia} aria-hidden="true">
          <Image
            src="/products/coils-strips.jpg"
            alt=""
            className={`${styles.heroImg} ${styles.heroImgCoil}`}
            data-hero-media=""
            width={1344}
            height={756}
            sizes="(max-width: 1024px) 58vw, 44vw"
            quality={85}
            priority
          />
          <Image
            src="/products/sheets-plates.jpg"
            alt=""
            className={`${styles.heroImg} ${styles.heroImgPlate}`}
            data-hero-media=""
            width={1344}
            height={756}
            sizes="34vw"
            quality={85}
          />
          <div className={styles.heroScrim} />
        </div>
        <div className={`wrap ${styles.heroInner}`} data-hero-copy="" data-hero-in="">
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.crumbLink}>Home</Link>
            <span className={styles.crumbSep} aria-hidden="true">/</span>
            <span aria-current="page" className={styles.crumbCur}>Products</span>
          </nav>
          <div className={styles.heroTitleRow}>
            <span className={styles.heroAccentBar} aria-hidden="true" />
            <h1 className={styles.heroTitle}>Our Products</h1>
          </div>
          <p className={styles.heroSub}>Explore our range of industrial metals.</p>
        </div>
      </section>

      <section className={styles.catalogSection}>
        <div className="wrap">
          <ProductsBrowser products={cards} categories={categories} />
        </div>
      </section>

      {rows.length ? (
        <section className={styles.finderSection}>
          <div className="wrap sec stack" style={{ gap: 20 }}>
            <SectionHead eyebrow="Compare" title="Aluminium grade finder" />
            <p style={{ color: 'var(--muted)' }}>A dot shows the forms in which a grade is listed. Select a dot to open that product in that grade.</p>
            <div className="table-scroll rv">
              <table className={`t ${styles.finder}`}>
                <caption className="sr-only">Aluminium grades and the product forms they are listed in</caption>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '16%' }}>Grade</th>
                    {cols.map((c) => (
                      <th key={c.slug} scope="col" style={{ textAlign: 'center' }}>
                        {c.name.replace('Aluminium ', '').replace('Pipes & Tubes', 'Tubes')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((g) => (
                    <tr key={g.slug}>
                      <th scope="row">{g.name}</th>
                      {cols.map((c) => {
                        const has = c.grades.some((x) => x.slug === g.slug)
                        return (
                          <td key={c.slug} style={{ textAlign: 'center' }}>
                            {has ? (
                              <Link href={`${c.href}/${g.slug}`} className={styles.dot} prefetch={false} aria-label={`${g.name} in ${c.name}`}>
                                ●
                              </Link>
                            ) : (
                              <span className={styles.none} aria-label={`${g.name} not listed in ${c.name}`}>–</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      <EnquiryBand />
    </>
  )
}
