// First draft of the privacy notice. The owner should read and confirm it (see QUESTIONS.md).
import { h, p, ul } from '../src/lib/lexical'

export const PRIVACY_TEXT: Record<string, unknown>[] = [
  p('This page explains, in plain words, what happens to the details you send us through the enquiry form on this website.'),
  h('h2', 'What we collect'),
  p('When you use the enquiry form we collect the details you type in: your name, company (optional), mobile number, email (optional), the product you ask about, size and quantity (optional) and your message.'),
  h('h2', 'Why we collect it'),
  p('We use these details only to reply to your enquiry, for example to send a price or to call you about availability.'),
  h('h2', 'Who sees it'),
  ul(['Our staff who handle enquiries.', 'Our email service, which delivers the enquiry to us.']),
  p('We do not sell your details.'),
  h('h2', 'How long we keep it'),
  p('We keep enquiries for as long as we need them to follow up and to keep a record of business with you. Ask us if you would like your enquiry removed.'),
  h('h2', 'Cookies and tracking'),
  p('This website does not use advertising cookies. If we turn on website statistics in future, this page will say so.'),
  h('h2', 'Contact us'),
  p('To ask about your details, call or email us using the contact details on the Contact page.'),
]
