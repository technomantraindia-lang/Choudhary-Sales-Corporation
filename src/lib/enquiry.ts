// Rules shared by the browser form and the server, so both check the same things.
export const LIMITS = { name: 120, company: 160, mobile: 30, email: 160, product: 200, sizeQuantity: 300, message: 3000, grade: 60 } as const

export type EnquiryInput = {
  name: string
  company: string
  mobile: string
  email: string
  product: string
  productSlug: string
  grade: string
  sizeQuantity: string
  message: string
}
export type FieldErrors = Partial<Record<keyof EnquiryInput, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Indian mobile (10 digits starting 6-9, with optional +91 / 91 / 0) or an international number starting with +. */
export function isValidMobile(raw: string): boolean {
  const s = raw.replace(/[\s\-().]/g, '')
  if (/^(\+?91|0)?[6-9]\d{9}$/.test(s)) return true
  return /^\+[1-9]\d{6,14}$/.test(s)
}

export function validateEnquiry(d: EnquiryInput): FieldErrors {
  const e: FieldErrors = {}
  if (d.name.trim().length < 2) e.name = 'Please enter your name'
  else if (d.name.length > LIMITS.name) e.name = `Name must be ${LIMITS.name} characters or fewer`
  if (!d.mobile.trim()) e.mobile = 'Please enter your mobile number'
  else if (!isValidMobile(d.mobile)) e.mobile = 'Enter a valid mobile number, for example 98765 43210 or +971 50 123 4567'
  if (d.email.trim() && (!EMAIL_RE.test(d.email.trim()) || d.email.length > LIMITS.email)) e.email = 'Enter a valid email address or leave it empty'
  if (d.company.length > LIMITS.company) e.company = `Company must be ${LIMITS.company} characters or fewer`
  if (d.product.length > LIMITS.product) e.product = `Product must be ${LIMITS.product} characters or fewer`
  if (d.sizeQuantity.length > LIMITS.sizeQuantity) e.sizeQuantity = `Must be ${LIMITS.sizeQuantity} characters or fewer`
  if (d.message.length > LIMITS.message) e.message = `Message must be ${LIMITS.message} characters or fewer`
  return e
}

export const FIELDS: (keyof EnquiryInput)[] = ['name', 'company', 'mobile', 'email', 'product', 'productSlug', 'grade', 'sizeQuantity', 'message']

export function emptyEnquiry(): EnquiryInput {
  return { name: '', company: '', mobile: '', email: '', product: '', productSlug: '', grade: '', sizeQuantity: '', message: '' }
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

export function whatsappSummary(d: EnquiryInput): string {
  const lines = [
    'Hello Choudhary Sales Corporation, I have sent an enquiry on your website.',
    `Name: ${d.name}`,
    d.company ? `Company: ${d.company}` : '',
    `Mobile: ${d.mobile}`,
    d.product ? `Product: ${d.product}` : '',
    d.sizeQuantity ? `Size and quantity: ${d.sizeQuantity}` : '',
    d.message ? `Message: ${d.message}` : '',
  ]
  return lines.filter(Boolean).join('\n')
}
