import Image from 'next/image'
import Link from 'next/link'
import type { SiteSetting } from '@/payload-types'
import { waLink } from '@/lib/site'
import { Icon } from './Icon'
import styles from './chrome.module.css'

const QUICK_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/products', label: 'Products' },
  { href: '/industries', label: 'Industries' },
  { href: '/blogs', label: 'Blogs' },
  { href: '/contact', label: 'Contact Us' },
]

const PRODUCT_LINKS = [
  { href: '/products?metal=aluminium', label: 'Aluminium' },
  { href: '/products?metal=stainless-steel', label: 'Stainless Steel' },
  { href: '/products?metal=mild-alloy-steel&q=mild', label: 'Mild Steel' },
  { href: '/products?metal=mild-alloy-steel&q=alloy', label: 'Alloy Steel' },
  { href: '/products?metal=copper-brass&q=copper', label: 'Copper' },
  { href: '/products?metal=copper-brass&q=brass', label: 'Brass' },
]

export function Footer({ s }: { s: SiteSetting }) {
  const c = s.company
  const year = new Date().getFullYear()
  const primaryPhone = c.phones?.find((p) => p.phone === c.headerPhone) || c.phones?.[0]
  const phoneDisplay = primaryPhone?.phone || '+91 97127 53644'
  const phoneTel = primaryPhone?.tel || '+919712753644'
  const email = c.email || 'choudharysalesbaroda@gmail.com'
  const address =
    c.address || 'Shop No. 6, Sahajanand Arcade, Near Hanuman Chowkdi, GIDC Makarpura, Vadodara – 390010, Gujarat, India'
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
  const wa = waLink(
    c.whatsapp || '919974193165',
    'Hello Choudhary Sales Corporation, I would like to enquire about industrial metals.',
  )

  return (
    <footer className={`dark ${styles.ft}`}>
      <div className={styles.ftGlow} aria-hidden="true" />
      <div className={styles.ftInner} data-footer-in="">
        <div className={styles.ftGrid}>
          {/* Column 1: Brand + Trust badges */}
          <div className={styles.ftBrand}>
            <Link href="/" className={styles.ftLogoBox} aria-label={`${c.name} home`}>
              <Image src="/brand/logo-full.jpg" alt={`${c.name} logo`} width={210} height={132} quality={90} />
            </Link>
            <p className={styles.ftTagline}>
              Your trusted partner in industrial metal solutions since {c.established || 2010}.
            </p>
            <div className={styles.ftBadges}>
              <span>Est. {c.established || 2010}</span>
              <span>Vadodara, Gujarat</span>
              <span>6 Metal Families</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className={styles.ftCol}>
            <h3>Quick Links</h3>
            <span className={styles.ftRule} aria-hidden="true" />
            <ul className={styles.ftList}>
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Products */}
          <div className={styles.ftCol}>
            <h3>Our Products</h3>
            <span className={styles.ftRule} aria-hidden="true" />
            <ul className={styles.ftList}>
              {PRODUCT_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className={styles.ftCol}>
            <h3>Contact Us</h3>
            <span className={styles.ftRule} aria-hidden="true" />
            <ul className={styles.ftContact}>
              <li>
                <span className={styles.ftIco} aria-hidden="true">
                  <Icon name="pin" size={18} strokeWidth={2} />
                </span>
                <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                  {address}
                </a>
              </li>
              <li>
                <span className={styles.ftIco} aria-hidden="true">
                  <Icon name="phone" size={18} strokeWidth={2} />
                </span>
                <a href={`tel:${phoneTel}`}>{phoneDisplay}</a>
              </li>
              <li>
                <span className={styles.ftIco} aria-hidden="true">
                  <Icon name="mail" size={18} strokeWidth={2} />
                </span>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            </ul>
            <div className={styles.ftActions}>
              <Link href="/contact" className={`btn ${styles.ftBtn}`} data-gsap-btn>
                <span>Request a Quote</span>
                <Icon name="arrow" size={15} />
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn ${styles.ftBtnGhost}`}
                data-gsap-btn
              >
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Bottom Copyright Bar */}
      <div className={styles.ftBottomBar}>
        <div className={styles.ftBottom}>
          <span>© {year} {c.name || 'Choudhary Sales Corporation'}. All rights reserved.</span>
          <div className={styles.ftBottomLinks}>
            <Link href="/products">Products</Link>
            <span aria-hidden="true">·</span>
            <Link href="/contact">Contact</Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
