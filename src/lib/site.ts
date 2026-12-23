export const siteUrl = () => (process.env.SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
export const absUrl = (path: string) => `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`

export function waLink(whatsapp: string, text?: string) {
  const base = `https://wa.me/${whatsapp.replace(/\D/g, '')}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

export function productWaText(product: string, grade?: string) {
  return `Hello Choudhary Sales Corporation, I would like to enquire about ${product}${grade ? ` in grade ${grade}` : ''}. Please share price and availability.`
}
