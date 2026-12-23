import Image from 'next/image'
import { Icon } from './Icon'
import { QuoteForm } from './QuoteForm'
import styles from './home.module.css'

type Props = {
  token: string
  whatsapp: string
  phone?: string
  phoneTel?: string
  email?: string
  location?: string
}

export function QuoteSection({
  token,
  whatsapp,
  phone = '+91 97127 53644',
  phoneTel = '+919712753644',
  email = 'choudharysalesbaroda@gmail.com',
  location = 'Makarpura GIDC, Vadodara, Gujarat',
}: Props) {
  return (
    <section id="quote" className={styles.quoteSec} aria-labelledby="quote-heading">
      <div className="wrap">
        <div className={`rv ${styles.quoteCard}`}>
          {/* Left Navy Info Panel */}
          <div className={styles.quoteLeft}>
            <div className={styles.quoteLeftBg} aria-hidden="true">
              <Image
                src="/products/sheets-plates.jpg"
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 480px"
                quality={90}
                className={styles.quoteLeftImg}
              />
              <div className={styles.quoteLeftShade} />
            </div>

            <div className={styles.quoteLeftIn}>
              <div className={styles.quoteEyebrowWrap}>
                <span className={styles.quoteEyebrow}>Request a Quote</span>
                <span className={styles.quoteEyebrowRule} aria-hidden="true" />
              </div>

              <h3 className={styles.quoteLeftTitle}>
                Let’s discuss your metal requirements.
              </h3>

              <p className={styles.quoteLeftText}>
                Share your specifications and our team will help you find the right material.
              </p>

              <ul className={styles.quoteContacts}>
                <li>
                  <span className={styles.quoteIco} aria-hidden="true">
                    <Icon name="phone" size={20} strokeWidth={2} />
                  </span>
                  <span className={styles.quoteDiv} aria-hidden="true" />
                  <a href={`tel:${phoneTel}`}>{phone}</a>
                </li>
                <li>
                  <span className={styles.quoteIco} aria-hidden="true">
                    <Icon name="mail" size={20} strokeWidth={2} />
                  </span>
                  <span className={styles.quoteDiv} aria-hidden="true" />
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
                <li>
                  <span className={styles.quoteIco} aria-hidden="true">
                    <Icon name="pin" size={20} strokeWidth={2} />
                  </span>
                  <span className={styles.quoteDiv} aria-hidden="true" />
                  <span>{location}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className={styles.quoteRight}>
            <div className={styles.quoteRightHead}>
              <h2 id="quote-heading" className={styles.quoteTitle}>
                Request a <span className={styles.quoteAccent}>Quote</span>
              </h2>
              <p className={styles.quoteSub}>Tell us what you need.</p>
            </div>

            <QuoteForm id="q" token={token} whatsapp={whatsapp} />
          </div>
        </div>
      </div>
    </section>
  )
}
