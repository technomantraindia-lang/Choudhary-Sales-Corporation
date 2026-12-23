import { Btn } from './Btn'
import styles from './chrome.module.css'
import type { SiteSetting } from '@/payload-types'
import { waLink } from '@/lib/site'

export function EnquiryBandView({ s }: { s: SiteSetting }) {
  const h = s.home
  return (
    <section className={`bg-red on-dark ${styles.band}`}>
      <div className="sweep" aria-hidden="true" />
      <div className={`wrap ${styles.bandIn}`}>
        <div className={`rvl ${styles.bandText}`}>
          <h2>{h?.ctaHeading || 'Tell us the metal, grade and size you need'}</h2>
          <p>{h?.ctaText || 'Send your requirement and our team will come back with price and availability.'}</p>
        </div>
        <div className={`rvr ${styles.bandBtns}`}>
          <Btn href="/contact" variant="white">
            Send enquiry
          </Btn>
          <Btn href={waLink(s.company.whatsapp || '919974193165')} variant="navy">
            WhatsApp us
          </Btn>
        </div>
      </div>
    </section>
  )
}
