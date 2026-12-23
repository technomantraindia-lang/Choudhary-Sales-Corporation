import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { LIMITS, FIELDS, validateEnquiry, escapeHtml, type EnquiryInput } from '@/lib/enquiry'
import { formAge } from '@/lib/formToken'
import { rateLimited } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

const MIN_FILL_MS = 2000
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max + 1) : '')
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ')

export async function POST(req: Request) {
  // 1. Size and shape of the request
  const len = Number(req.headers.get('content-length') || 0)
  if (len > 30_000) return NextResponse.json({ error: 'too_large' }, { status: 413 })
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  // 2. Hidden field that only bots fill in. Pretend it worked, save nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true })
  }

  // 3. Form must have been open for a moment
  const age = formAge(body.ft)
  if (age === null || age < MIN_FILL_MS) {
    return NextResponse.json({ error: 'too_fast', message: 'Please wait a moment and press Send again.' }, { status: 400 })
  }

  // 4. Check the fields on the server too
  const data = {} as EnquiryInput
  for (const f of FIELDS) data[f] = clean(body[f], (LIMITS as Record<string, number>)[f] ?? 200)
  const errors = validateEnquiry(data)
  if (Object.keys(errors).length) return NextResponse.json({ error: 'invalid', errors }, { status: 422 })

  // 5. Rate limit per IP (only counted for valid-looking submissions)
  const ip = (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim()
  const max = Number(process.env.RATE_LIMIT_MAX || 8)
  if (rateLimited(`enq:${ip}`, max, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited', message: 'Too many enquiries from this connection. Please call or WhatsApp us.' }, { status: 429 })
  }

  // 6. Save first
  const payload = await getPayloadClient()
  let id: number | string
  try {
    const doc = await payload.create({
      collection: 'enquiries',
      data: {
        name: data.name, company: data.company, mobile: data.mobile, email: data.email, product: data.product, productSlug: data.productSlug,
        grade: data.grade, sizeQuantity: data.sizeQuantity, message: data.message, status: 'new', emailStatus: 'pending',
      },
      overrideAccess: true,
    })
    id = doc.id
  } catch (err) {
    console.error('[enquiry] could not save enquiry', err)
    return NextResponse.json({ error: 'save_failed' }, { status: 500 })
  }

  // 7. Then email. A failed email never loses the enquiry.
  const to = process.env.ENQUIRY_TO
  let emailStatus: 'sent' | 'failed' | 'skipped' = 'skipped'
  let emailError = ''
  if (to && process.env.SMTP_HOST) {
    try {
      const rows: [string, string][] = [
        ['Name', data.name], ['Company', data.company], ['Mobile', data.mobile], ['Email', data.email], ['Product', data.product],
        ['Grade', data.grade], ['Size and quantity', data.sizeQuantity], ['Message', data.message],
      ]
      const filled = rows.filter(([, v]) => v)
      await payload.sendEmail({
        to,
        ...(data.email ? { replyTo: data.email } : {}),
        subject: oneLine(`New enquiry from ${data.name}${data.product ? ` - ${data.product}` : ''}`).slice(0, 200),
        text: filled.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nEnquiry ID: ${id}`,
        html: `<h2>New website enquiry</h2><table cellpadding="6" style="border-collapse:collapse">${filled
          .map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${escapeHtml(k)}</td><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
          .join('')}</table><p style="color:#666">Enquiry ID: ${id}</p>`,
      })
      emailStatus = 'sent'
    } catch (err) {
      emailStatus = 'failed'
      emailError = err instanceof Error ? err.message : String(err)
      console.error('[enquiry] email failed (enquiry is saved)', err)
    }
  }
  try {
    await payload.update({ collection: 'enquiries', id, data: { emailStatus, emailError }, overrideAccess: true })
  } catch (err) {
    console.error('[enquiry] could not update email status', err)
  }

  return NextResponse.json({ ok: true })
}
