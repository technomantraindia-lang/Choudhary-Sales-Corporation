import type { SiteSetting } from '@/payload-types'
import type { BlogView, ProductView } from '@/lib/types'

export { buildGradeFinder, cardView, toPic } from '@/lib/views'

export type ExportData = {
  settings: SiteSetting
  products: ProductView[]
  categories: { slug: string; name: string }[]
  posts: { view: BlogView; content: unknown }[]
}
export const data = () => (globalThis as any).__CSC__ as ExportData

export const showDrafts = () => false
export const getSettings = async () => data().settings
export const getProducts = async () => data().products
export const getCategories = async () => data().categories
export const getBlogPosts = async () => data().posts.map((p) => p.view)
export const getBlogPost = async (slug: string) => data().posts.find((p) => p.view.slug === slug) || null
