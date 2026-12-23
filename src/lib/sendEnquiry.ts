import type { EnquiryInput, FieldErrors } from './enquiry'

export type SendResult =
  | { ok: true; via: 'server' | 'whatsapp' }
  | { ok: false; errors?: FieldErrors; message?: string }

/**
 * Sends an enquiry to the website's own server, which saves it and emails it.
 * The plain HTML export has no server, so it swaps this file for one that opens WhatsApp instead.
 */
export async function sendEnquiry(data: EnquiryInput, meta: { website: string; token: string; whatsapp: string }): Promise<SendResult> {
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, website: meta.website, ft: meta.token }),
    })
    if (res.ok) return { ok: true, via: 'server' }
    const j = await res.json().catch(() => ({}))
    return { ok: false, errors: res.status === 422 ? j.errors : undefined, message: j.message }
  } catch {
    return { ok: false }
  }
}
