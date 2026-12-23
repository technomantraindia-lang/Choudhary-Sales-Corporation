import { whatsappSummary, type EnquiryInput } from '@/lib/enquiry'
import type { SendResult } from '@/lib/sendEnquiry'

/** Plain HTML has no server to save or email an enquiry, so WhatsApp opens with everything filled in. */
export async function sendEnquiry(d: EnquiryInput, meta: { website: string; whatsapp: string }): Promise<SendResult> {
  if (meta.website) return { ok: true, via: 'whatsapp' } // a bot filled the hidden field
  const text = whatsappSummary(d).replace('I have sent an enquiry on your website.', 'I have an enquiry from your website.')
  window.open(`https://wa.me/${meta.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  return { ok: true, via: 'whatsapp' }
}
