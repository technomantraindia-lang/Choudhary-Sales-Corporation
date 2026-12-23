import styles from './chrome.module.css'
import type { SiteSetting } from '@/payload-types'

export function TopBar({ s }: { s: SiteSetting }) {
  const c = s.company
  const phone = c.phones?.find((p) => p.phone === c.headerPhone) || c.phones?.[0]
  return (
    <div className={styles.topbar}>
      <div className={`wrap ${styles.topbarIn}`}>
        <span className={styles.tagline}>{c.topBarText || c.tagline}</span>
        <span>
          {phone ? (
            <a className={styles.phoneLink} href={`tel:${phone.tel}`}>
              {phone.phone}
            </a>
          ) : null}
          <span className={styles.sep} aria-hidden="true">
            |
          </span>
          <a className={styles.mailLink} href={`mailto:${c.email}`}>
            {c.email}
          </a>
        </span>
      </div>
    </div>
  )
}
