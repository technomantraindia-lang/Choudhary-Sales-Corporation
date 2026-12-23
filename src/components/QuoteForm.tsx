'use client'

import { useRef, useState } from 'react'
import { Icon } from './Icon'
import { emptyEnquiry, validateEnquiry, whatsappSummary, type EnquiryInput } from '@/lib/enquiry'
import { sendEnquiry } from '@/lib/sendEnquiry'
import styles from './quoteform.module.css'

const MATERIALS = [
  'Aluminium',
  'Stainless Steel',
  'Mild Steel',
  'Alloy Steel',
  'Copper',
  'Brass',
  'Other Metals',
]

const PRODUCT_TYPES = [
  'Sheets & Plates',
  'Round Bars',
  'Flat Bars',
  'Square Bars',
  'Hexagonal Bars',
  'Pipes & Tubes',
  'Coils & Strips',
  'Angles & Channels',
  'Fittings & Flanges',
  'Other',
]

/** The quote form: on the home page and in the "Get a quote" popup. `id` keeps the field names of the two apart. */
export function QuoteForm({ id, token, whatsapp }: { id: string; token: string; whatsapp: string }) {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [material, setMaterial] = useState('')
  const [productType, setProductType] = useState('')
  const [details, setDetails] = useState('')
  const [honey, setHoney] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [sent, setSent] = useState<{ via: 'server' | 'whatsapp'; data: EnquiryInput } | null>(null)
  const sending = useRef(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (sending.current) return

    if (!name.trim() || !userEmail.trim() || !mobile.trim()) {
      setError('Please fill in Full Name, Email, and Phone Number.')
      return
    }

    const data: EnquiryInput = {
      ...emptyEnquiry(),
      name: name.trim(),
      company: company.trim(),
      email: userEmail.trim(),
      mobile: mobile.trim(),
      product: [material, productType].filter(Boolean).join(' - ') || 'General Metal Enquiry',
      message: details.trim(),
    }
    const problem = Object.values(validateEnquiry(data))[0]
    if (problem) {
      setError(problem)
      return
    }

    setError('')
    sending.current = true
    setStatus('sending')
    const res = await sendEnquiry(data, { website: honey, token, whatsapp })
    sending.current = false
    if (res.ok) {
      setSent({ via: res.via, data })
      setStatus('sent')
      setName('')
      setCompany('')
      setUserEmail('')
      setMobile('')
      setMaterial('')
      setProductType('')
      setDetails('')
    } else {
      setError(Object.values(res.errors || {})[0] || res.message || 'Could not submit your enquiry. Please try again or call us directly.')
      setStatus('failed')
    }
  }

  return status === 'sent' ? (
    <div className={styles.quoteSuccess} role="status">
      <span className={styles.quoteSuccessIco} aria-hidden="true">
        <Icon name="check" size={28} strokeWidth={3} />
      </span>
      <h3>{sent?.via === 'whatsapp' ? 'One last step: press Send in WhatsApp' : 'Thank you! Enquiry received.'}</h3>
      <p>
        {sent?.via === 'whatsapp' ? (
          <>
            WhatsApp has opened with your details filled in. If it did not open,{' '}
            <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappSummary(sent.data))}`} target="_blank" rel="noopener noreferrer">open WhatsApp here</a>.
          </>
        ) : (
          'Our team will review your metal requirement and get back to you shortly with pricing and availability.'
        )}
      </p>
      <button
        type="button"
        className={styles.quoteSubmit}
        onClick={() => setStatus('idle')}
      >
        Send Another Enquiry <Icon name="arrow" size={18} strokeWidth={2.2} />
      </button>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className={styles.quoteForm} noValidate>
      <div className={styles.quoteGrid}>
        <div className={styles.quoteField} data-quote-item="">
          <label htmlFor={`${id}-name`}>
            Full Name <span className={styles.req}>*</span>
          </label>
          <input
            id={`${id}-name`}
            type="text"
            required
            autoComplete="name"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className={styles.quoteField} data-quote-item="">
          <label htmlFor={`${id}-company`}>Company Name</label>
          <input
            id={`${id}-company`}
            type="text"
            autoComplete="organization"
            placeholder="Enter company name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
        <div className={styles.quoteField} data-quote-item="">
          <label htmlFor={`${id}-email`}>
            Email <span className={styles.req}>*</span>
          </label>
          <input
            id={`${id}-email`}
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your email address"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
          />
        </div>
        <div className={styles.quoteField} data-quote-item="">
          <label htmlFor={`${id}-phone`}>
            Phone Number <span className={styles.req}>*</span>
          </label>
          <input
            id={`${id}-phone`}
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            placeholder="Enter your phone number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
          />
        </div>
        <div className={styles.quoteField} data-quote-item="">
          <label htmlFor={`${id}-material`}>Material Type</label>
          <select
            id={`${id}-material`}
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
          >
            <option value="">Select material</option>
            {MATERIALS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.quoteField} data-quote-item="">
          <label htmlFor={`${id}-product`}>Product Type</label>
          <select
            id={`${id}-product`}
            value={productType}
            onChange={(e) => setProductType(e.target.value)}
          >
            <option value="">Select product</option>
            {PRODUCT_TYPES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.quoteField} data-quote-item="">
        <label htmlFor={`${id}-details`}>Requirement Details</label>
        <textarea
          id={`${id}-details`}
          rows={4}
          placeholder="Grade, size, quantity and additional requirements"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
      </div>

      {/* Honeypot */}
      <div className={styles.quoteHoney} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input
          id={`${id}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honey}
          onChange={(e) => setHoney(e.target.value)}
        />
      </div>

      {error ? (
        <p className={styles.quoteError} role="alert">
          {error}
        </p>
      ) : null}

      <div data-quote-item="">
        <button
          type="submit"
          className={`press ${styles.quoteSubmit}`}
          disabled={status === 'sending'}
        >
          {status === 'sending' ? 'Submitting…' : 'Submit Enquiry'}
          <Icon name="arrow" size={18} strokeWidth={2.2} />
        </button>
      </div>
    </form>
  )
}
