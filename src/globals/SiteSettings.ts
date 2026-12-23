import type { GlobalConfig, Field } from 'payload'
import { globalAfterChangeRefresh } from '../hooks/revalidate'
import { isStaff, publicRead } from '../access'

const text = (name: string, extra: Partial<Field> = {}): Field => ({ name, type: 'text', ...extra }) as Field

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  access: { read: publicRead, update: isStaff },
  hooks: { afterChange: [globalAfterChangeRefresh] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Company',
          name: 'company',
          fields: [
            text('name', { required: true }),
            text('shortName'),
            text('tagline', { admin: { description: 'Shown under the logo, e.g. Dealers & Stockist' } }),
            text('topBarText', { admin: { description: 'Thin bar at the very top of every page.' } }),
            { name: 'established', type: 'number', required: true },
            text('city'),
            text('address', { required: true }),
            text('email', { required: true }),
            {
              name: 'phones',
              type: 'array',
              minRows: 1,
              fields: [text('person', { required: true }), text('phone', { required: true }), text('tel', { required: true, admin: { description: 'Number for the call link, with country code and no spaces, e.g. +919974193165' } })],
            },
            text('headerPhone', { admin: { description: 'Phone shown in the top bar. Must match one of the phones above.' } }),
            text('whatsapp', { admin: { description: 'WhatsApp number with country code and no + or spaces, e.g. 919974193165' } }),
            text('domain'),
            text('businessHours', { admin: { description: 'Leave empty to hide business hours on the Contact page.' } }),
            { name: 'values', type: 'array', fields: [text('text', { required: true })] },
            { name: 'serves', type: 'array', label: 'Who we serve', fields: [text('text', { required: true })] },
          ],
        },
        {
          label: 'Founder',
          name: 'founder',
          fields: [
            text('name'),
            text('role', { admin: { description: 'For example Founder' } }),
            { name: 'photo', type: 'upload', relationTo: 'media' },
            { name: 'message', type: 'textarea', admin: { description: 'Founder’s own words. Leave empty to hide.' } },
            { name: 'background', type: 'textarea', admin: { description: 'Experience and role. Leave empty to hide.' } },
          ],
        },
        {
          label: 'Home page',
          name: 'home',
          fields: [
            text('heroEyebrow'),
            text('heroLine1'),
            text('heroLine2'),
            text('heroAccent', { admin: { description: 'Third line, shown in a lighter red.' } }),
            { name: 'heroText', type: 'textarea' },
            text('heroPrimaryLabel'),
            text('heroSecondaryLabel'),
            { name: 'metalFamilies', type: 'number', admin: { description: 'The “Metal families” counter.' } },
            {
              name: 'heroVideo',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'video' } },
              admin: { description: 'Optional background video for the top of the home page. Upload an MP4 (H.264) or WebM file: landscape, 1920 x 1080, 10 to 20 seconds, no sound needed, under 20 MB. Leave empty for no video.' },
            },
            {
              name: 'heroVideoPoster',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'image' } },
              admin: { description: 'Picture shown while the video loads, and for visitors who turn motion off. Use the first frame of the video.' },
            },
            {
              name: 'showcase',
              type: 'array',
              label: 'Hero showcase (5 products)',
              maxRows: 6,
              fields: [
                { name: 'product', type: 'relationship', relationTo: 'products', required: true },
                text('thumbLabel', { required: true }),
                text('caption', { admin: { description: 'Leave empty to use the product name.' } }),
                text('subtitle'),
              ],
            },
            {
              name: 'metalTabs',
              type: 'array',
              label: 'Explore by metal (tabs)',
              fields: [
                text('label', { required: true }),
                text('title', { required: true }),
                { name: 'text', type: 'textarea', required: true },
                { name: 'image', type: 'upload', relationTo: 'media' },
                text('seeAllHref', { required: true, admin: { description: 'Where “See these products” goes, e.g. /products?metal=aluminium' } }),
                {
                  name: 'forms',
                  type: 'array',
                  fields: [text('label', { required: true }), text('href', { required: true, admin: { description: 'Page this chip opens, e.g. /products/aluminium/sheet' } })],
                },
              ],
            },
            text('rangeEyebrow'),
            text('rangeHeading'),
            {
              name: 'rangeCards',
              type: 'array',
              label: 'Product range cards',
              fields: [
                text('title', { required: true }),
                text('meta'),
                { name: 'text', type: 'textarea' },
                { name: 'image', type: 'upload', relationTo: 'media' },
                text('href', { required: true }),
              ],
            },
            text('aboutHeading'),
            { name: 'aboutText1', type: 'textarea' },
            { name: 'aboutText2', type: 'textarea' },
            { name: 'aboutImage', type: 'upload', relationTo: 'media' },
            text('whyHeading'),
            {
              name: 'whyCards',
              type: 'array',
              label: 'Why buyers choose us',
              maxRows: 6,
              fields: [
                text('title', { required: true }),
                { name: 'text', type: 'textarea', required: true },
                { name: 'icon', type: 'select', defaultValue: 'shield', options: ['shield', 'rupee', 'box', 'truck'] },
              ],
            },
            text('stepsHeading'),
            { name: 'steps', type: 'array', label: 'How to order', maxRows: 6, fields: [text('title', { required: true }), { name: 'text', type: 'textarea', required: true }] },
            text('industriesHeading'),
            text('blogHeading'),
            text('ctaHeading'),
            { name: 'ctaText', type: 'textarea' },
          ],
        },
        {
          label: 'Industries',
          fields: [
            {
              name: 'industries',
              type: 'array',
              admin: { description: 'Shown in two moving rows on the home page.' },
              fields: [text('text', { required: true })],
            },
          ],
        },
        {
          label: 'Contact and map',
          fields: [
            text('mapEmbedUrl', {
              admin: {
                description:
                  'Optional. Paste a Google Maps embed address (starts with https://www.google.com/maps/embed) to show an exact pin. Leave empty to search by the address.',
              },
            }),
          ],
        },
        {
          label: 'Privacy',
          fields: [{ name: 'privacyText', type: 'richText', label: 'Privacy notice' }],
        },
        {
          label: 'Analytics',
          fields: [text('analyticsId', { admin: { description: 'Optional. A Google Analytics measurement ID such as G-XXXXXXXXXX. Leave empty for no tracking.' } })],
        },
      ],
    },
  ],
}
