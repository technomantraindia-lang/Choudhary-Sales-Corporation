// Turns the website's addresses into the file names used by the plain HTML version.

export type Route =
  | { page: 'home' | 'about' | 'industries' | 'products' | 'blogs' | 'contact' | 'privacy' | '404' }
  | { page: 'product'; category: string; product: string; grade?: string }
  | { page: 'blog'; slug: string }

const FIXED: Record<string, string> = {
  '/': 'index.html', '/about': 'about.html', '/industries': 'industries.html', '/products': 'products.html',
  '/blogs': 'blogs.html', '/contact': 'contact.html', '/privacy': 'privacy.html',
}

export const productFile = (category: string, product: string) => `product-${category}-${product}.html`
export const blogFile = (slug: string) => `blog-${slug}.html`

/** '/products/aluminium/plate/6061' becomes 'product-aluminium-plate.html?grade=6061' */
export function toFile(href: string): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const [, path, query = '', hash = ''] = href.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/)!
  if (FIXED[path]) return FIXED[path] + query + hash
  const p = path.split('/').filter(Boolean)
  if (p[0] === 'products' && p.length >= 3) return productFile(p[1], p[2]) + (p[3] ? `?grade=${p[3]}` : query) + hash
  if (p[0] === 'blogs' && p.length === 2) return blogFile(p[1]) + query + hash
  if (/\.(jpe?g|png|webp|mp4|webm|svg)$/i.test(path)) return toAsset(path)
  return path + query + hash
}

/** Pictures and videos live in the assets folder. Photos are converted to WebP. */
export function toAsset(src: string): string {
  const p = src.split('?')[0].replace(/^\/api\/media\/file\//, '/media/')
  return 'assets' + p.replace(/\.(jpe?g|png)$/i, '.webp')
}
