'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { Icon } from './Icon'
import { QuoteForm } from './QuoteForm'
import { QUOTE_EVENT, type QuoteEvent } from '@/lib/quotePopup'
import { waLink } from '@/lib/site'
import styles from './quotepopup.module.css'

type Props = { token: string; whatsapp: string; phone: string; phoneTel: string; email: string }

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const isSheet = () => window.matchMedia('(max-width: 720px)').matches

/**
 * The "Get a quote" popup. On wide screens it grows out of the button that was pressed; on phones it is a sheet
 * that comes up from below. Only transform and opacity move, so it stays smooth on slow phones.
 */
export function QuotePopup({ token, whatsapp, phone, phoneTel, email }: Props) {
  const pathname = usePathname()
  // Built on first use, then kept, so closing by mistake does not lose what was typed
  const [used, setUsed] = useState(false)
  const [turn, setTurn] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const from = useRef<{ rect: DOMRect; back: HTMLElement | null } | null>(null)
  const motion = useRef<gsap.core.Timeline | null>(null)
  const closing = useRef(false)

  useEffect(() => {
    const onOpen = (e: Event) => {
      from.current = (e as QuoteEvent).detail
      setUsed(true)
      setTurn((t) => t + 1)
    }
    window.addEventListener(QUOTE_EVENT, onOpen)
    return () => window.removeEventListener(QUOTE_EVENT, onOpen)
  }, [])

  /** Where the card starts and ends: part of the way towards the button. */
  const away = () => {
    const card = cardRef.current
    const r = from.current?.rect
    if (!card || isSheet()) return { yPercent: 104, x: 0, y: 0, scale: 1, rotationX: 0 }
    const w = card.offsetWidth
    const h = card.offsetHeight
    const x = r ? r.left + r.width / 2 - window.innerWidth / 2 : 0
    const y = r ? r.top + r.height / 2 - window.innerHeight / 2 : 0
    return { yPercent: 0, x: gsap.utils.clamp(-w / 2, w / 2, x) * 0.5, y: gsap.utils.clamp(-h / 2, h / 2, y) * 0.5, scale: 0.72, rotationX: 10 }
  }

  const finish = useCallback(() => {
    motion.current?.kill()
    motion.current = null
    closing.current = false
    dialogRef.current?.close()
    document.body.classList.remove('lock')
  }, [])

  const close = useCallback(() => {
    if (closing.current || !dialogRef.current?.open) return
    const back = from.current?.back
    const done = () => {
      finish()
      back?.focus({ preventScroll: true })
    }
    if (calm()) return done()
    closing.current = true
    motion.current?.kill()
    const sheet = isSheet()
    motion.current = gsap
      .timeline({ onComplete: done })
      .to(cardRef.current, { ...away(), opacity: sheet ? 1 : 0, duration: sheet ? 0.42 : 0.38, ease: 'power3.in' }, 0)
      .to(veilRef.current, { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 0.06)
  }, [finish])

  useEffect(() => {
    const dialog = dialogRef.current
    const card = cardRef.current
    if (!turn || !dialog || !card) return
    motion.current?.kill()
    closing.current = false
    if (!dialog.open) dialog.showModal()
    document.body.classList.add('lock')
    // With a mouse the visitor can type at once. On a phone this would push the keyboard over the sheet.
    const field = window.matchMedia('(pointer: fine)').matches ? card.querySelector<HTMLElement>('input') : null
    ;(field || closeRef.current)?.focus({ preventScroll: true })
    card.scrollTop = 0

    const parts = card.querySelectorAll('[data-quote-in], [data-quote-item]')
    const pic = card.querySelector('[data-quote-pic]')
    const rule = card.querySelectorAll('[data-quote-rule]')
    const shine = card.querySelector('[data-quote-shine]')
    if (calm()) {
      gsap.set([veilRef.current, card, pic, ...rule, ...parts], { clearProps: 'transform,opacity' })
      return
    }
    const sheet = isSheet()
    const tl = gsap
      .timeline({ paused: true, defaults: { ease: 'expo.out' } })
      .fromTo(veilRef.current, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'power2.out' }, 0)
      .fromTo(
        card,
        { ...away(), opacity: sheet ? 1 : 0, transformPerspective: 1400 },
        { x: 0, y: 0, yPercent: 0, scale: 1, rotationX: 0, duration: sheet ? 0.8 : 0.95, clearProps: 'transform' },
        0,
      )
      .to(card, { opacity: 1, duration: 0.3, ease: 'power1.out' }, 0)
      .fromTo(pic, { scale: 1.22 }, { scale: 1, duration: 1.6 }, 0)
      .fromTo(parts, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, stagger: 0.035, clearProps: 'transform,opacity' }, sheet ? 0.06 : 0.16)
      .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power4.inOut' }, 0.3)
      .fromTo(shine, { xPercent: -120, opacity: 1 }, { xPercent: 420, duration: 1.1, ease: 'power2.inOut' }, 0.35)
      .set(shine, { opacity: 0 })
    motion.current = tl
    // Showing the popup costs one long frame. The movement starts after it, so nothing is skipped.
    tl.progress(0.0001)
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => {
      if (motion.current === tl) tl.play(0)
    }))
    return () => cancelAnimationFrame(frame)
  }, [turn])

  // A link inside the popup leads to another page
  useEffect(() => {
    if (dialogRef.current?.open) finish()
  }, [pathname, finish])

  useEffect(() => () => {
    motion.current?.kill()
    document.body.classList.remove('lock')
  }, [])

  if (!used) return null

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="quote-popup-title"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      // The browser may close it by itself, for example on a second Esc
      onClose={() => { if (motion.current || document.body.classList.contains('lock')) finish() }}
    >
      <div ref={veilRef} className={styles.veil} aria-hidden="true" onClick={close} />
      <div ref={cardRef} className={styles.card}>
        <div className={styles.side}>
          <div className={styles.sidePic} data-quote-pic="" aria-hidden="true">
            <Image src="/products/round-bars.jpg" alt="" fill sizes="(max-width: 720px) 1px, 380px" quality={90} className={styles.sideImg} />
          </div>
          <div className={styles.sideShade} aria-hidden="true" />
          <div className={styles.sideIn}>
            <p className={styles.sideTitle} data-quote-in="">Let’s discuss your metal requirements.</p>
            <span className={styles.rule} data-quote-rule="" aria-hidden="true" />
            <p className={styles.sideText} data-quote-in="">Share your specifications and our team will help you find the right material.</p>
            <ul className={styles.contacts}>
              {phone ? <li data-quote-in=""><a href={`tel:${phoneTel}`}><Icon name="phone" size={18} strokeWidth={2} />{phone}</a></li> : null}
              <li data-quote-in=""><a href={waLink(whatsapp)} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} strokeWidth={2} />WhatsApp us</a></li>
              <li data-quote-in=""><a href={`mailto:${email}`}><Icon name="mail" size={18} strokeWidth={2} />{email}</a></li>
            </ul>
          </div>
        </div>
        <div className={styles.main}>
          <div className={styles.head}>
            <div data-quote-in="">
              <h2 id="quote-popup-title" className={styles.title}>Get a <span>quote</span></h2>
              <p className={styles.sub}>Tell us the metal, grade, size and quantity.</p>
            </div>
            <button ref={closeRef} type="button" className={`circle-btn press ${styles.close}`} aria-label="Close quote form" onClick={close}>
              <Icon name="close" size={20} />
            </button>
          </div>
          <QuoteForm id="pop" token={token} whatsapp={whatsapp} />
          <p className={styles.fine} data-quote-in="">
            We use these details only to reply to your enquiry. See our <Link href="/privacy" onClick={finish}>privacy notice</Link>.
          </p>
        </div>
        <span className={styles.shine} data-quote-shine="" aria-hidden="true" />
      </div>
    </dialog>
  )
}
