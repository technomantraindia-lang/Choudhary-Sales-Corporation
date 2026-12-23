import type { SiteSetting } from '@/payload-types'
import { absUrl } from './site'

export function localBusinessLd(s: SiteSetting) {
  const c = s.company
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': absUrl('/#business'),
    name: c.name,
    url: absUrl('/'),
    image: absUrl('/brand/logo-full.jpg'),
    logo: absUrl('/brand/logo-mark.jpg'),
    email: c.email,
    telephone: c.phones?.[0]?.tel,
    foundingDate: String(c.established),
    founder: s.founder?.name ? { '@type': 'Person', name: s.founder.name } : undefined,
    address: { '@type': 'PostalAddress', streetAddress: c.address, addressLocality: 'Vadodara', addressRegion: 'Gujarat', postalCode: '390010', addressCountry: 'IN' },
    ...(c.businessHours ? { openingHours: c.businessHours } : {}),
  }
}

export function breadcrumbLd(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absUrl(it.href) })),
  }
}
