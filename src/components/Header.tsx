'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from './Icon'
import { Btn } from './Btn'
import { openQuote } from '@/lib/quotePopup'
import styles from './chrome.module.css'

const PRODUCT_CATEGORIES = [
  { href: '/products?metal=aluminium', label: 'Aluminium', desc: 'Sheets, plates, bars, pipes & coils' },
  { href: '/products?metal=stainless-steel', label: 'Stainless Steel', desc: 'Pipes, sheets, bars & fittings' },
  { href: '/products?metal=mild-alloy-steel&q=mild', label: 'Mild Steel', desc: 'Plates, channels, angles & bars' },
  { href: '/products?metal=mild-alloy-steel&q=alloy', label: 'Alloy Steel', desc: 'Round bars, shafts & forged blocks' },
  { href: '/products?metal=copper-brass&q=copper', label: 'Copper', desc: 'Rods, busbars, plates & tubes' },
  { href: '/products?metal=copper-brass&q=brass', label: 'Brass', desc: 'Round, hex bars, coils & tubes' },
]

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/products', label: 'Products', dropdown: true },
  { href: '/industries', label: 'Industries' },
  { href: '/blogs', label: 'Blogs' },
  { href: '/contact', label: 'Contact' },
]

export function Header({ name, tagline, phone, phoneTel, email }: { name: string; tagline: string; phone: string; phoneTel: string; email: string }) {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const [mobCatOpen, setMobCatOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)

  // On product pages the header scrolls away and the section bar sticks instead.
  const isProductPage = /^\/products\/[^/]+\/[^/]+/.test(pathname)

  const isOn = (href: string) => {
    if (href.startsWith('/#')) return false
    return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')
  }

  const close = useCallback(() => {
    setOpen(false)
    btnRef.current?.focus()
  }, [])

  useEffect(() => {
    setOpen(false)
    setDropOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!dropOpen) return
    const onDocClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false)
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onEsc)
    }
  }, [dropOpen])

  useEffect(() => {
    document.body.classList.toggle('lock', open)
    if (open) closeRef.current?.focus()
    return () => document.body.classList.remove('lock')
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  /** A link to the contact page that opens the popup instead. Ctrl-click and pages without scripts still get the link. */
  const quote = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    openQuote(e.currentTarget, open ? btnRef.current : e.currentTarget)
    setOpen(false)
  }

  const logo = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-header.webp" alt={`${name} - ${tagline}`} className={styles.logoFullImg} width={316} height={328} />
      <span className="sr-only">{name} (home page)</span>
    </>
  )

  return (
    <>
      <header className={`${styles.header} ${isProductPage ? styles.headerStatic : ''}`}>
        <div className={styles.headerIn}>
          <Link href="/" className={styles.logo}>
            {logo}
          </Link>
          <nav className={styles.nav} aria-label="Main">
            {NAV.map((n) =>
              n.dropdown ? (
                <div
                  key={n.href}
                  ref={dropRef}
                  className={styles.navDropWrap}
                  onMouseEnter={() => setDropOpen(true)}
                  onMouseLeave={() => setDropOpen(false)}
                >
                  <div className={styles.navDropTriggerRow}>
                    <Link
                      href={n.href}
                      className={isOn(n.href) ? 'on' : undefined}
                      aria-current={isOn(n.href) ? 'page' : undefined}
                      onClick={() => setDropOpen(false)}
                    >
                      {n.label}
                    </Link>
                    <button
                      type="button"
                      className={`${styles.navChevronBtn} ${dropOpen ? styles.navChevronOpen : ''}`}
                      aria-label="Toggle product categories"
                      aria-expanded={dropOpen}
                      onClick={() => setDropOpen((v) => !v)}
                    >
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>

                  {dropOpen ? (
                    <div className={styles.navDropMenu} role="menu" aria-label="Product categories">
                      <div className={styles.navDropGrid}>
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <Link
                            key={cat.label}
                            href={cat.href}
                            role="menuitem"
                            className={styles.navDropItem}
                            onClick={() => setDropOpen(false)}
                          >
                            <span className={styles.navDropDot} aria-hidden="true" />
                            <span className={styles.navDropCopy}>
                              <strong>{cat.label}</strong>
                              <small>{cat.desc}</small>
                            </span>
                            <Icon name="arrow" size={14} className={styles.navDropArrow} />
                          </Link>
                        ))}
                      </div>
                      <Link
                        href="/products"
                        role="menuitem"
                        className={styles.navDropAll}
                        onClick={() => setDropOpen(false)}
                      >
                        <span>View All Products</span>
                        <Icon name="arrow" size={15} />
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : (
                <Link key={n.href} href={n.href} className={isOn(n.href) ? 'on' : undefined} aria-current={isOn(n.href) ? 'page' : undefined}>
                  {n.label}
                </Link>
              ),
            )}
            <Btn href="/contact" variant="red" aria-haspopup="dialog" onClick={quote}>
              Get a quote
            </Btn>
          </nav>
          <button ref={btnRef} type="button" className={styles.menuBtn} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}>
            <Icon name="menu" size={22} />
            <span>Menu</span>
          </button>
        </div>
      </header>
      <div id="mobile-menu" ref={panelRef} className={`${styles.panel} ${open ? styles.panelOpen : ''}`} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!open} {...(!open ? { inert: true } : {})}>
        <div className={styles.panelTop}>
          <span className={`${styles.logoName}`}>{name}</span>
          <button ref={closeRef} type="button" className={styles.panelClose} aria-label="Close menu" onClick={close}>
            <Icon name="close" size={24} />
          </button>
        </div>
        <nav className={styles.panelNav} aria-label="Mobile">
          {NAV.map((n) =>
            n.dropdown ? (
              <div key={n.href} className={styles.mobDropWrap}>
                <div className={styles.mobDropRow}>
                  <Link
                    href={n.href}
                    className={isOn(n.href) ? 'on' : undefined}
                    aria-current={isOn(n.href) ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {n.label}
                  </Link>
                  <button
                    type="button"
                    className={`${styles.mobDropToggle} ${mobCatOpen ? styles.navChevronOpen : ''}`}
                    aria-label="Show product categories"
                    aria-expanded={mobCatOpen}
                    onClick={() => setMobCatOpen((v) => !v)}
                  >
                    <svg viewBox="0 0 16 16" width="20" height="20" fill="none" aria-hidden="true">
                      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                {mobCatOpen ? (
                  <div className={styles.mobDropList}>
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <Link key={cat.label} href={cat.href} onClick={() => setOpen(false)}>
                        {cat.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <Link key={n.href} href={n.href} className={isOn(n.href) ? 'on' : undefined} aria-current={isOn(n.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                {n.label}
              </Link>
            ),
          )}
          <Btn href="/contact" variant="red" aria-haspopup="dialog" onClick={quote}>
            Get a quote
          </Btn>
        </nav>
        <div className={styles.panelFoot}>
          <a href={`tel:${phoneTel}`}>{phone}</a>
          <a href={`mailto:${email}`}>{email}</a>
        </div>
      </div>
    </>
  )
}
