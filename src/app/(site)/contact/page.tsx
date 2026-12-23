import type { Metadata } from 'next'
import { getProducts, getSettings } from '@/lib/data'
import { makeFormToken } from '@/lib/formToken'
import { waLink } from '@/lib/site'
import { EnquiryForm } from '@/components/EnquiryForm'
import { Icon } from '@/components/Icon'
import { Btn } from '@/components/Btn'
import styles from '@/components/contact.module.css'

export const metadata: Metadata = {
  title: 'Contact and enquiry',
  description: 'Send your metal requirement to Choudhary Sales Corporation in Vadodara. Call, WhatsApp or use the enquiry form for price and availability.',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string; grade?: string }> }) {
  const sp = await searchParams
  const [s, products] = await Promise.all([getSettings(), getProducts()])
  const c = s.company

  // Pre-fill from ?product=<slug or category/slug>&grade=<grade-slug>
  let initial: { product?: string; productSlug?: string; grade?: string } = {}
  const ref = typeof sp.product === 'string' ? sp.product.slice(0, 120) : ''
  if (ref) {
    const [a, b] = ref.split('/')
    const p = b ? products.find((x) => x.categorySlug === a && x.slug === b) : products.find((x) => x.slug === ref)
    if (p) {
      const g = typeof sp.grade === 'string' ? p.grades.find((x) => x.slug === sp.grade!.toLowerCase()) : undefined
      initial = { product: g ? `${p.name} ${g.name}` : p.name, productSlug: `${p.categorySlug}/${p.slug}`, grade: g?.name || '' }
    }
  }

  const map = (() => {
    const custom = s.mapEmbedUrl?.trim()
    if (custom && /^https:\/\/www\.google\.com\/maps\/embed/.test(custom)) return custom
    return `https://www.google.com/maps?q=${encodeURIComponent(c.address)}&output=embed`
  })()
  const phone = c.phones?.find((p) => p.phone === c.headerPhone) || c.phones?.[0]

  return (
    <>
      <section className="bg-navy dark page-hero">
        <div className="glow" aria-hidden="true" style={{ right: -120, top: -200, width: 560, height: 560, background: 'radial-gradient(circle, rgba(168,32,24,0.55), transparent 66%)' }} />
        <div className="wrap inner">
          <div className="in"><p className="eyebrow light">Contact us</p></div>
          <h1 className="in" style={{ animationDelay: '0.12s' }}>Send your requirement</h1>
          <p className="lead in" style={{ animationDelay: '0.24s' }}>Share the metal, grade, size and quantity. Call, WhatsApp or use the form.</p>
        </div>
      </section>

      <section className="bg-silver">
        <div className={`wrap ${styles.cards}`} data-cards="">
          {(c.phones || []).map((p) => (
            <a key={p.tel} href={`tel:${p.tel}`} className={`card ${styles.ccard}`}>
              <span className={styles.cicon}><Icon name="phone" size={26} /></span>
              <span>
                <span className={styles.cname}>{p.person}</span>
                <span className={styles.cnum}>{p.phone}</span>
              </span>
            </a>
          ))}
        </div>
        <div className={`wrap ${styles.main}`}>
          <div className="rv" style={{ flex: '1 1 520px', display: 'flex', minWidth: 0 }}>
            <EnquiryForm
              token={makeFormToken()}
              initial={initial}
              whatsapp={c.whatsapp || '919974193165'}
              phone={phone?.phone || ''}
              phoneTel={phone?.tel || ''}
            />
          </div>
          <div className={`rv ${styles.side}`}>
            <div className={`dark ${styles.visit}`}>
              <h2>Visit us</h2>
              <div className={styles.visitRow}><Icon name="pin" size={22} /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`} target="_blank" rel="noopener noreferrer">{c.address}</a></div>
              <div className={styles.visitRow}><Icon name="mail" size={22} /><a href={`mailto:${c.email}`}>{c.email}</a></div>
              {c.businessHours ? <p>{c.businessHours}</p> : null}
            </div>
            <iframe className={styles.map} title={`Map showing ${c.name}`} src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <Btn href={waLink(c.whatsapp || '919974193165')} variant="navy">Chat on WhatsApp</Btn>
          </div>
        </div>
      </section>
    </>
  )
}
