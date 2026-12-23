/**
 * Loads seed/content.json and seed/images into the database.
 * Safe to run twice: existing items are left alone (so edits made in the admin are kept).
 * To overwrite existing catalogue items with the file values, run:  SEED_FORCE=true npm run seed
 */
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { doc } from '../src/lib/lexical'
import { BLOG_BODIES } from './blog-drafts'
import { PRIVACY_TEXT } from './privacy-text'

const FORCE = process.env.SEED_FORCE === 'true'
const root = path.resolve(process.cwd(), 'seed')
const content = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'))

const ALT: Record<string, string> = {
  'sheet.jpg': 'Aluminium sheet', 'plate.jpg': 'Aluminium plate stack', 'flat-bar.jpg': 'Aluminium flat bars', 'round-bar.jpg': 'Aluminium round bars',
  'square-bar.jpg': 'Aluminium square bars', 'hex-bar.jpg': 'Aluminium hex bars', 'pipe.jpg': 'Aluminium pipes and tubes', 'coil.jpg': 'Aluminium coil',
  'angle.jpg': 'Metal angle sections', 'ss-tube.jpg': 'Stainless steel tubes', 'fittings.jpg': 'Stainless steel pipe fittings', 'flange.jpg': 'Stainless steel flanges',
  'fastener.jpg': 'Stainless steel fasteners', 'valve.jpg': 'Forged valves', 'instrument.jpg': 'Instrument fittings', 'copper.jpg': 'Copper rods and bars',
  'brass.jpg': 'Brass rods and tubes', 'brass-coil.jpg': 'Brass sheet and coil', 'refinery.jpg': 'Process plant',
}
const SYMBOL: Record<string, string> = { Magnesium: 'Mg', Silicon: 'Si', Iron: 'Fe', Copper: 'Cu', Chromium: 'Cr', Zinc: 'Zn', Manganese: 'Mn', Titanium: 'Ti', Aluminium: 'Al' }

async function main() {
  const payload = await getPayload({ config })
  const log = (m: string) => console.log(`[seed] ${m}`)

  // ---- Media ----
  const mediaIds = new Map<string, number>()
  async function media(rel: string, altOverride?: string): Promise<number> {
    const file = path.basename(rel)
    const key = `${file}|${altOverride || ''}`
    if (mediaIds.has(key)) return mediaIds.get(key)!
    const found = await payload.find({ collection: 'media', where: { filename: { equals: file } }, limit: 1, overrideAccess: true })
    let id: number
    if (found.docs[0]) id = found.docs[0].id
    else {
      const created = await payload.create({
        collection: 'media',
        data: { alt: altOverride || ALT[file] || file },
        filePath: path.join(root, 'images', file),
        overrideAccess: true,
      })
      id = created.id
    }
    mediaIds.set(key, id)
    return id
  }

  // ---- Categories ----
  const catIds = new Map<string, number>()
  for (const [i, c] of (content.categories as { name: string; slug: string }[]).entries()) {
    const found = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1, overrideAccess: true })
    if (found.docs[0]) {
      catIds.set(c.slug, found.docs[0].id)
      if (FORCE) await payload.update({ collection: 'categories', id: found.docs[0].id, data: { name: c.name, order: i + 1 }, overrideAccess: true })
    } else {
      const created = await payload.create({ collection: 'categories', data: { name: c.name, slug: c.slug, order: i + 1 }, overrideAccess: true })
      catIds.set(c.slug, created.id)
    }
  }
  log(`categories: ${catIds.size}`)

  // ---- Grades ----
  const gradeIds = new Map<string, number>()
  for (const [i, g] of (content.grades as any[]).entries()) {
    const composition = g.composition_percent
      ? Object.entries(g.composition_percent as Record<string, string>).map(([el, value]) => ({ element: SYMBOL[el] ? `${el} (${SYMBOL[el]})` : el, value }))
      : []
    const tp = g.typical_T6_properties
    const data: any = {
      name: g.name, slug: g.slug, order: i + 1, series: g.series || '', equivalent: g.equivalent || '', description: g.description || '', uses: g.uses || '',
      density: g.density_g_cm3, composition,
      typicalProperties: tp ? { temper: 'T6', tensileStrength: tp.tensileStrength, yieldStrength: tp.yieldStrength, elongation: tp.elongation, brinellHardness: tp.brinellHardness, note: tp.note } : {},
    }
    const found = await payload.find({ collection: 'grades', where: { slug: { equals: g.slug } }, limit: 1, overrideAccess: true })
    if (found.docs[0]) {
      gradeIds.set(g.slug, found.docs[0].id)
      if (FORCE) await payload.update({ collection: 'grades', id: found.docs[0].id, data, overrideAccess: true })
    } else {
      const created = await payload.create({ collection: 'grades', data, overrideAccess: true })
      gradeIds.set(g.slug, created.id)
    }
  }
  log(`grades: ${gradeIds.size}`)
  const gradeIdByName = new Map<string, number>((content.grades as any[]).map((g) => [g.name, gradeIds.get(g.slug)!]))

  // ---- Products ----
  const rangeRe = /^([\d.]+)\s*[–-]\s*([\d.]+)\s*mm$/
  let made = 0
  for (const prod of content.products as any[]) {
    const isPlate = prod.category === 'aluminium' && prod.slug === 'plate'
    const imgs: { image: number; alt?: string }[] = []
    if (isPlate) {
      const alts = ['Aluminium plate stack', 'Flat aluminium surface', 'Cut aluminium pieces', 'Process plant']
      for (const [i, rel] of (content.plateDetail.gallery as string[]).entries()) imgs.push({ image: await media(rel), alt: alts[i] })
    } else if (prod.image) imgs.push({ image: await media(prod.image), alt: prod.name })

    const sizeRanges: any[] = []
    let tempers: string[] = []
    for (const s of prod.specs as { label: string; value: string }[]) {
      if (s.label === 'Temper') { tempers = s.value.split(',').map((t) => t.trim()).filter(Boolean); continue }
      const m = rangeRe.exec(s.value)
      if (m) sizeRanges.push({ label: s.label, min: Number(m[1]), max: Number(m[2]), unit: 'mm' })
      else sizeRanges.push({ label: s.label, text: s.value })
    }
    if (isPlate) tempers = content.plateDetail.tempers

    const calc = prod.calculator
    const calculator: any = { shape: 'none' }
    if (calc) {
      calculator.shape = calc.shape
      for (const k of ['thickness', 'width', 'length', 'diameter', 'side', 'acrossFlats', 'outerDiameter']) {
        if (Array.isArray(calc[k])) calculator[k] = { min: calc[k][0], max: calc[k][1] }
      }
      if (isPlate) {
        calculator.thickness.default = 25
        calculator.width.default = 1250
        calculator.length.default = 2500
      }
    }
    const gradeList: string[] = isPlate ? content.plateDetail.gradeOrder : prod.grades
    const data: any = {
      name: prod.name, slug: prod.slug, category: catIds.get(prod.category), order: prod.order, published: true, description: prod.description,
      images: imgs, specs: prod.specs, sizeRanges, calculator,
      grades: gradeList.map((n) => gradeIdByName.get(n)).filter(Boolean),
      tempers: tempers.map((temper) => ({ temper })),
      applications: [],
    }
    if (isPlate) {
      data.applications = []
      for (const a of content.plateDetail.applications as any[]) data.applications.push({ title: a.title, text: a.text, image: await media(a.image) })
    }
    const found = await payload.find({
      collection: 'products',
      where: { and: [{ slug: { equals: prod.slug } }, { category: { equals: catIds.get(prod.category) } }] },
      limit: 1, overrideAccess: true,
    })
    if (found.docs[0]) {
      if (FORCE) await payload.update({ collection: 'products', id: found.docs[0].id, data, overrideAccess: true })
    } else {
      await payload.create({ collection: 'products', data, overrideAccess: true })
      made++
    }
  }
  log(`products: ${content.products.length} in file, ${made} created`)

  // ---- Blog drafts ----
  let drafts = 0
  for (const post of content.blogPosts as any[]) {
    const found = await payload.find({ collection: 'blog-posts', where: { slug: { equals: post.slug } }, limit: 1, overrideAccess: true })
    const body = BLOG_BODIES[post.slug]
    const data: any = {
      title: post.title, slug: post.slug, category: post.category, summary: post.summary, image: await media(post.image),
      status: 'draft', content: body ? doc(...body) : undefined,
    }
    if (found.docs[0]) { if (FORCE) await payload.update({ collection: 'blog-posts', id: found.docs[0].id, data: { ...data, status: undefined }, overrideAccess: true }) }
    else { await payload.create({ collection: 'blog-posts', data, overrideAccess: true }); drafts++ }
  }
  log(`blog drafts created: ${drafts}`)

  // ---- Site settings ----
  const current = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
  if (!current.company?.name || FORCE) {
    const c = content.company
    const est = c.established
    const link = (slug: string, cat = 'aluminium') => `/products/${cat}/${slug}`
    const settings: any = {
      company: {
        name: c.name, shortName: c.shortName, tagline: c.tagline, topBarText: `Dealers & Stockist of industrial metals · Since ${est}`, established: est, city: c.city,
        address: c.address, email: c.email, phones: c.phones, headerPhone: c.headerPhone, whatsapp: c.whatsapp, domain: c.domain || '', businessHours: c.businessHours || '',
        values: c.values.map((text: string) => ({ text })), serves: c.serves.map((text: string) => ({ text })),
      },
      founder: { name: c.founder, role: 'Founder' },
      home: {
        heroEyebrow: `Established ${est} · Vadodara, Gujarat`, heroLine1: 'Your Trusted Partner', heroLine2: 'in Industrial Metal', heroAccent: 'Solutions.',
        heroText: 'Quality materials. Reliable supply. Since ' + est + '.',
        heroPrimaryLabel: 'Explore Products', heroSecondaryLabel: 'Request a Quote', metalFamilies: 6,
        showcase: await Promise.all([
          ['aluminium', 'round-bar', 'Round Bar', 'Aluminium Round Bar', 'Diameter 6.35 – 350 mm'],
          ['stainless-steel', 'pipes-tubes', 'SS Tubes', 'SS Pipes & Tubes', 'Stainless steel'],
          ['copper-brass', 'copper-rods-bars', 'Copper', 'Copper Rods & Bars', 'Electrical and engineering'],
          ['aluminium', 'coil', 'Coil', 'Aluminium Coil', 'Press work and roll forming'],
          ['aluminium', 'plate', 'Plate', 'Aluminium Plate', 'Thickness 8 – 350 mm'],
        ].map(async ([cat, slug, thumbLabel, caption, subtitle]) => {
          const r = await payload.find({ collection: 'products', where: { and: [{ slug: { equals: slug } }, { category: { equals: catIds.get(cat) } }] }, limit: 1, overrideAccess: true })
          return { product: r.docs[0].id, thumbLabel, caption, subtitle }
        })),
        metalTabs: [
          { label: 'Aluminium', title: 'Aluminium', text: 'Sheet, plate, bar and tube in commonly used grades, from 1050 to 7075.', image: await media('flat-bar.jpg', 'Aluminium flat bars'), seeAllHref: '/products?metal=aluminium',
            forms: [['Sheet', link('sheet')], ['Plate', link('plate')], ['Flat Bar', link('flat-bar')], ['Round Bar', link('round-bar')], ['Square Bar', link('square-bar')], ['Hex Bar', link('hex-bar')], ['Pipes & Tubes', link('pipes-tubes')], ['Coil', link('coil')]].map(([label, href]) => ({ label, href })) },
          { label: 'Stainless Steel', title: 'Stainless Steel', text: 'Flat products, bar, tube, fittings, flanges, fasteners and valves.', image: await media('fittings.jpg'), seeAllHref: '/products?metal=stainless-steel',
            forms: [['Sheets & Plates', link('sheets-plates', 'stainless-steel')], ['Bars', '/products?metal=stainless-steel&q=bar'], ['Pipes & Tubes', link('pipes-tubes', 'stainless-steel')], ['Pipe Fittings', link('pipe-fittings', 'stainless-steel')], ['Flanges', link('flanges', 'stainless-steel')], ['Fasteners', link('fasteners', 'stainless-steel')], ['Forged Valves', link('forged-valves', 'stainless-steel')]].map(([label, href]) => ({ label, href })) },
          { label: 'Copper & Brass', title: 'Copper & Brass', text: 'Non-ferrous stock for electrical, engineering and decorative work.', image: await media('brass.jpg'), seeAllHref: '/products?metal=copper-brass',
            forms: [['Copper Rods', link('copper-rods-bars', 'copper-brass')], ['Copper Sheets', link('copper-sheets-plates', 'copper-brass')], ['Copper Pipes', link('copper-pipes', 'copper-brass')], ['Brass Rods', link('brass-rods-bars', 'copper-brass')], ['Brass Sheet & Coil', link('brass-sheet-coil', 'copper-brass')], ['Brass Tubes', link('brass-tubes', 'copper-brass')]].map(([label, href]) => ({ label, href })) },
          { label: 'Mild & Alloy Steel', title: 'Mild & Alloy Steel', text: 'EN-series and alloy steels, with profile cutting to your drawing.', image: await media('refinery.jpg'), seeAllHref: '/products?metal=mild-alloy-steel',
            forms: [['EN-Series Mild Steel', link('en-series-mild-steel', 'mild-alloy-steel')], ['Alloy Steel', link('alloy-steel', 'mild-alloy-steel')], ['MS Profile Cutting', link('ms-profile-cutting', 'mild-alloy-steel')]].map(([label, href]) => ({ label, href })) },
        ],
        rangeEyebrow: 'Product range', rangeHeading: 'Stock forms for every workshop',
        rangeCards: await Promise.all([
              ['Sheets', '0.5 – 6.35 mm thick', 'Flat sheet for fabrication, panels and enclosures.', 'sheet.jpg', link('sheet')],
              ['Plates', '8 – 350 mm thick', 'Thick plate for machining, tooling and structures.', 'plate.jpg', link('plate')],
              ['Round Bars', '6.35 – 350 mm dia', 'Solid rod for turned and machined parts.', 'round-bar.jpg', link('round-bar')],
              ['Flat Bars', '20 – 400 mm wide', 'Flats for frames, supports and busbar work.', 'flat-bar.jpg', link('flat-bar')],
              ['Square & Hex Bars', 'Square up to 350 mm', 'Bar stock for fittings and fasteners.', 'square-bar.jpg', '/products?q=bar&metal=aluminium'],
              ['Pipes & Tubes', '20 – 300 mm OD', 'Hollow sections for process and structural use.', 'pipe.jpg', link('pipes-tubes')],
              ['Fittings & Flanges', 'Stainless steel', 'Butt weld, forged and screwed fittings.', 'fittings.jpg', '/products?metal=stainless-steel'],
              ['Copper & Brass', 'Rod, sheet, tube', 'Non-ferrous stock for electrical and engineering work.', 'brass.jpg', '/products?metal=copper-brass'],
            ].map(async ([title, meta, text, img, href]) => ({ title, meta, text, href, image: await media(img) }))),
        aboutHeading: `Supplying industry since ${est}`,
        aboutText1: 'Choudhary Sales Corporation is an established industrial metal supplier based in Vadodara. We focus on material quality, competitive pricing, dependable sourcing and timely delivery.',
        aboutText2: `Founded by ${c.founder}, we aim to build long-term business relationships.`,
        aboutImage: await media('refinery.jpg', 'Process plant'),
        whyHeading: 'Why buyers choose us',
        whyCards: [
          { title: 'Material quality', text: 'Material chosen to match the grade and temper you ask for.', icon: 'shield' },
          { title: 'Competitive pricing', text: 'The right material at the right price, for single pieces or bulk.', icon: 'rupee' },
          { title: 'Dependable sourcing', text: 'One supplier for ferrous and non-ferrous requirements.', icon: 'box' },
          { title: 'Timely delivery', text: 'Quick service so your production keeps moving.', icon: 'truck' },
        ],
        stepsHeading: 'Four simple steps',
        steps: [
          { title: 'Share requirement', text: 'Send the metal, grade, size and quantity by form, phone or WhatsApp.' },
          { title: 'Confirm details', text: 'We confirm temper, size and availability with you.' },
          { title: 'Receive quote', text: 'You get the price for the material you need.' },
          { title: 'Get delivery', text: 'Material is arranged for dispatch or pickup.' },
        ],
        industriesHeading: 'Materials for many industries', blogHeading: 'Buying guides and metal basics',
        ctaHeading: 'Tell us the metal, grade and size you need', ctaText: 'Send your requirement and our team will come back with price and availability.',
      },
      industries: c.industries.map((text: string) => ({ text })),
      mapEmbedUrl: '',
      privacyText: doc(...PRIVACY_TEXT),
      analyticsId: '',
    }
    await payload.updateGlobal({ slug: 'site-settings', data: settings, overrideAccess: true })
    log('site settings written')
  } else log('site settings already present (left unchanged)')

  log('done')
  process.exit(0)
}

await main().catch((e) => { console.error(e); process.exit(1) })
