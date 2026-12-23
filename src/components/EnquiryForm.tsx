'use client'

import React, { useRef, useState } from 'react'
import Link from 'next/link'
import { Icon } from './Icon'
import { Btn } from './Btn'
import { emptyEnquiry, validateEnquiry, whatsappSummary, LIMITS, type EnquiryInput, type FieldErrors } from '@/lib/enquiry'
import { sendEnquiry } from '@/lib/sendEnquiry'
import styles from './contact.module.css'

type Props = {
  token: string
  initial?: Partial<EnquiryInput>
  whatsapp: string
  phone: string
  phoneTel: string
}

export function EnquiryForm({ token, initial, whatsapp, phone, phoneTel }: Props) {
  const [data, setData] = useState<EnquiryInput>({ ...emptyEnquiry(), ...initial })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [note, setNote] = useState('')
  const [honey, setHoney] = useState('')
  const sending = useRef(false)
  const [via, setVia] = useState<'server' | 'whatsapp'>('server')
  const [sentCopy, setSentCopy] = useState<EnquiryInput | null>(null)

  const waBase = `https://wa.me/${whatsapp.replace(/\D/g, '')}`
  const set = (k: keyof EnquiryInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setData((d) => ({ ...d, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending.current) return
    const errs = validateEnquiry(data)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    sending.current = true
    setState('sending')
    setNote('')
    const res = await sendEnquiry(data, { website: honey, token, whatsapp })
    sending.current = false
    if (res.ok) {
      setSentCopy(data)
      setVia(res.via)
      setState('sent')
    } else if (res.errors) {
      setErrors(res.errors)
      setState('idle')
    } else {
      setNote(res.message || '')
      setState('failed')
    }
  }

  if (state === 'sent' && sentCopy) {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successIcon}><Icon name="check" size={28} strokeWidth={3} /></span>
        <h2>{via === 'server' ? 'Thank you. We have your enquiry.' : 'One last step: press Send in WhatsApp'}</h2>
        <p>{via === 'server' ? 'Our team will call or write to you soon with price and availability.' : 'WhatsApp has opened with your details filled in. If it did not open, use the button below.'}</p>
        <div className={styles.successBtns}>
          <Btn href={`${waBase}?text=${encodeURIComponent(whatsappSummary(sentCopy))}`} variant="navy">{via === 'server' ? 'Send on WhatsApp too' : 'Open WhatsApp'}</Btn>
          <button type="button" className="btn btn-white" onClick={() => { setData({ ...emptyEnquiry() }); setState('idle'); setSentCopy(null) }}>
            Send another enquiry
          </button>
        </div>
      </div>
    )
  }

  const err = (k: keyof EnquiryInput) => (errors[k] ? <span id={`e-${k}`} className="err" role="alert">{errors[k]}</span> : null)
  const aria = (k: keyof EnquiryInput) => ({ id: `f-${k}`, 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `e-${k}` : undefined })

  return (
    <form onSubmit={submit} noValidate className={styles.form} aria-labelledby="enquiry-title">
      <h2 id="enquiry-title" className="h2">Enquiry form</h2>
      <div className={styles.grid}>
        <div className="field"><label htmlFor="f-name">Name *</label><input {...aria('name')} name="name" type="text" autoComplete="name" required value={data.name} onChange={set('name')} maxLength={LIMITS.name + 1} />{err('name')}</div>
        <div className="field"><label htmlFor="f-company">Company</label><input {...aria('company')} name="company" type="text" autoComplete="organization" value={data.company} onChange={set('company')} />{err('company')}</div>
        <div className="field"><label htmlFor="f-mobile">Mobile *</label><input {...aria('mobile')} name="mobile" type="tel" autoComplete="tel" inputMode="tel" required value={data.mobile} onChange={set('mobile')} placeholder="e.g. 98765 43210" />{err('mobile')}</div>
        <div className="field"><label htmlFor="f-email">Email</label><input {...aria('email')} name="email" type="email" autoComplete="email" value={data.email} onChange={set('email')} />{err('email')}</div>
        <div className="field"><label htmlFor="f-product">Product</label><input {...aria('product')} name="product" type="text" value={data.product} onChange={set('product')} placeholder="e.g. Aluminium plate 6061 T6" />{err('product')}</div>
        <div className="field"><label htmlFor="f-sizeQuantity">Size and quantity</label><input {...aria('sizeQuantity')} name="sizeQuantity" type="text" value={data.sizeQuantity} onChange={set('sizeQuantity')} placeholder="e.g. 25 × 500 × 1000 mm, 4 pcs" />{err('sizeQuantity')}</div>
      </div>
      <div className="field"><label htmlFor="f-message">Message</label><textarea {...aria('message')} name="message" rows={4} value={data.message} onChange={set('message')} />{err('message')}</div>
      {/* Bots fill every field. People never see this one. */}
      <div className={styles.honey} aria-hidden="true">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
      </div>
      <button type="submit" className={`btn btn-red ${styles.send}`} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send enquiry'}
      </button>
      <p className={styles.fine}>We use these details only to reply to your enquiry. See our <Link href="/privacy">privacy notice</Link>.</p>
      {state === 'failed' ? (
        <div className={styles.fail} role="alert">
          <strong>We could not send your enquiry.</strong>{' '}
          {note || 'Nothing is lost: what you typed is still here. Please try again, or contact us directly.'}
          <div className={styles.failBtns}>
            <a className="btn btn-navy btn-sm" href={`tel:${phoneTel}`}>Call {phone}</a>
            <a className="btn btn-white btn-sm" href={`${waBase}?text=${encodeURIComponent(whatsappSummary(data))}`} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </div>
        </div>
      ) : null}
    </form>
  )
}
