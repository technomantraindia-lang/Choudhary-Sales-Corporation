/**
 * Writes the whole website as plain HTML files into html-export/ (npm run export:html).
 * The files open with a double-click and work on any simple web hosting. They are made from the same
 * components as the real website, so run this again after changing the design or the products.
 * Set EXPORT_URL to the web address the files will get, for example https://www.example.com, so shared links are right.
 * There is no admin panel in it, and the forms open WhatsApp instead of sending an email.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import * as esbuild from 'esbuild'
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { getBlogPost, getBlogPosts, getCategories, getProducts, getSettings } from '../src/lib/data'
import { PRELOADER_ONCE } from '../src/lib/preloaderOnce'
import { blogFile, productFile, toAsset, type Route } from './html-export/links'
import type { ExportData } from './html-export/shims/data'

const root = process.cwd()
const out = path.join(root, 'html-export')
const here = path.join(root, 'scripts/html-export')
const work = path.join(root, 'node_modules/.cache/html-export')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

async function bundle(entry: string, outfile: string, server: boolean) {
  const shim = (f: string) => path.join(here, 'shims', f)
  await esbuild.build({
    entryPoints: [path.join(here, entry)],
    outfile,
    bundle: true,
    // Class names must be the same in the pages and in the styles, so names are shortened in a second step
    minifyWhitespace: !server,
    minifySyntax: !server,
    format: server ? 'esm' : 'iife',
    platform: server ? 'node' : 'browser',
    target: server ? 'node22' : 'es2020',
    jsx: 'automatic',
    jsxImportSource: 'csc-jsx',
    loader: { '.module.css': 'local-css', '.css': 'css' },
    external: server ? ['react', 'react-dom', 'react/jsx-runtime'] : [],
    define: { 'process.env.NODE_ENV': '"production"', 'process.env.SITE_URL': JSON.stringify(process.env.EXPORT_URL || '') },
    alias: {
      'csc-jsx/jsx-runtime': shim('jsx-runtime.ts'),
      'next/link': shim('next-link.tsx'),
      'next/image': shim('next-image.tsx'),
      'next/navigation': shim('next-navigation.ts'),
      '@/components/EnquiryBand': shim('enquiry-band.tsx'),
      '@/components/JsonLd': shim('json-ld.ts'),
      '@/lib/formToken': shim('form-token.ts'),
      '@/lib/sendEnquiry': shim('send-enquiry.ts'),
      '@/lib/data': shim('data.ts'),
    },
    plugins: [{
      name: 'data-shim',
      setup(b) {
        b.onResolve({ filter: /^\.\/industryScene$/ }, () => ({ path: shim('industry-scene.ts') }))
        b.onResolve({ filter: /^\.\/data$/ }, (a) => (a.importer.replace(/\\/g, '/').endsWith('/src/lib/productPage.tsx') ? { path: shim('data.ts') } : undefined))
      },
    }],
    legalComments: 'none',
    logOverride: { 'module-level-directive': 'silent' },
    logLevel: 'warning',
  })
}

/** Copies a picture (as WebP, never enlarged) or a video into the export. */
async function asset(src: string) {
  const media = src.startsWith('/api/media/file/')
  const name = decodeURIComponent(src.split('?')[0]).replace('/api/media/file/', '')
  const from = media ? path.join(root, process.env.MEDIA_DIR || 'media', name) : path.join(root, 'public', name)
  const to = path.join(out, decodeURIComponent(toAsset(src)))
  if (!fs.existsSync(from)) throw new Error(`File not found: ${from}`)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  if (/\.(jpe?g|png)$/i.test(from)) await sharp(from).resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 86 }).toFile(to)
  else fs.copyFileSync(from, to)
}

async function main() {
  const payload = await getPayload({ config })
  const posts = await getBlogPosts()
  const data: ExportData = {
    settings: await getSettings(),
    products: await getProducts(),
    categories: await getCategories(),
    posts: (await Promise.all(posts.map((p) => getBlogPost(p.slug)))).filter((p) => p !== null),
  }
  const name = data.settings.company.name

  fs.mkdirSync(path.join(out, 'assets/fonts'), { recursive: true })
  fs.mkdirSync(work, { recursive: true })
  await Promise.all([bundle('client.tsx', path.join(out, 'assets/app.js'), false), bundle('server.tsx', path.join(work, 'server.mjs'), true)])

  // The 3D scene of the industries section (see shims/industry-scene.ts)
  await esbuild.build({
    entryPoints: [path.join(root, 'src/components/industryScene.ts')], outfile: path.join(out, 'assets/industry-scene.js'),
    bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2020', legalComments: 'none', logLevel: 'warning',
  })

  const appJs = path.join(out, 'assets/app.js')
  fs.writeFileSync(appJs, (await esbuild.transform(fs.readFileSync(appJs, 'utf8'), { minify: true, target: 'es2020' })).code)

  // Styles: the bundled site styles plus the two fonts
  const fonts = [['Barlow Condensed', 'barlow-condensed', [600, 700]], ['Inter', 'inter', [400, 600, 700]]] as const
  let css = `:root{--font-barlow:'Barlow Condensed';--font-inter:'Inter'}`
  for (const [family, file, weights] of fonts)
    for (const w of weights) {
      const f = `${file}-latin-${w}-normal.woff2`
      fs.copyFileSync(path.join(root, 'src/fonts', f), path.join(out, 'assets/fonts', f))
      css += `@font-face{font-family:'${family}';font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2')}`
    }
  fs.writeFileSync(path.join(out, 'assets/styles.css'), css + fs.readFileSync(path.join(out, 'assets/app.css'), 'utf8'))
  fs.rmSync(path.join(out, 'assets/app.css'))
  fs.writeFileSync(path.join(out, 'assets/data.js'), `window.__CSC__=${JSON.stringify(data).replace(/</g, '\\u003c')}`)
  await sharp(path.join(root, 'src/app/icon.jpg')).resize(64, 64, { fit: 'contain', background: '#fff' }).png().toFile(path.join(out, 'assets/icon.png'))

  const about = 'Industrial metal supplier in Vadodara, Gujarat: aluminium, stainless steel, mild steel, alloy steel, copper and brass.'
  const pages: { file: string; route: Route; title: string; text: string }[] = [
    { file: 'index.html', route: { page: 'home' }, title: `${name} | Aluminium, stainless steel, copper and brass in Vadodara`, text: about },
    { file: 'about.html', route: { page: 'about' }, title: `About us | ${name}`, text: about },
    { file: 'industries.html', route: { page: 'industries' }, title: `Industries We Serve | ${name}`, text: about },
    { file: 'products.html', route: { page: 'products' }, title: `All products | ${name}`, text: 'Browse aluminium, stainless steel, copper, brass, mild steel and alloy steel products. Search by name or grade.' },
    { file: 'blogs.html', route: { page: 'blogs' }, title: `Blogs: metal knowledge for buyers | ${name}`, text: 'Short guides on grades, tempers, sizes and buying metal.' },
    { file: 'contact.html', route: { page: 'contact' }, title: `Contact and enquiry | ${name}`, text: 'Call, WhatsApp or use the enquiry form for price and availability.' },
    { file: 'privacy.html', route: { page: 'privacy' }, title: `Privacy notice | ${name}`, text: 'How we use the details you send.' },
    { file: '404.html', route: { page: '404' }, title: `Page not found | ${name}`, text: about },
    ...data.products.map((p) => ({ file: productFile(p.categorySlug, p.slug), route: { page: 'product', category: p.categorySlug, product: p.slug } as Route, title: `${p.name} | ${name}`, text: p.description })),
    ...data.posts.map((p) => ({ file: blogFile(p.view.slug), route: { page: 'blog', slug: p.view.slug } as Route, title: `${p.view.title} | ${name}`, text: p.view.summary })),
  ]

  ;(globalThis as any).__CSC__ = data
  const { html } = (await import(pathToFileURL(path.join(work, 'server.mjs')).href + `?t=${Date.now()}`)) as { html: (r: Route) => Promise<string> }
  for (const p of pages) {
    fs.writeFileSync(path.join(out, p.file), `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.text)}">
<meta name="theme-color" content="#102868">
<link rel="icon" href="assets/icon.png">
<link rel="stylesheet" href="assets/styles.css">
<script>${PRELOADER_ONCE}</script>
<noscript><style>.bouncer-loader{display:none}</style></noscript>
</head>
<body data-route="${esc(JSON.stringify(p.route))}">
<div id="root">${await html(p.route)}</div>
<script src="assets/data.js"></script>
<script src="assets/app.js"></script>
</body>
</html>
`)
  }

  // Every picture or video that a component, a style or the product data can ask for
  const code = fs.readFileSync(path.join(out, 'assets/app.js'), 'utf8') + JSON.stringify(data)
  const files = new Set(code.match(/\/(?:brand|products|metals|industries|api\/media\/file)\/[\w%.-]+\.(?:jpe?g|png|webp|mp4|webm)/gi) || [])
  await Promise.all([...files].map(asset))

  console.log(`[export] ${pages.length} pages and ${files.size} pictures and videos written to html-export/`)
  await payload.destroy()
}

await main().catch((e) => { console.error(e); process.exit(1) })
process.exit(0)
