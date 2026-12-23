import type { ProductCardView } from './types'

/** Search matches name, description and grade names, ignoring case. */
export function filterProducts(list: ProductCardView[], metal: string, q: string): ProductCardView[] {
  const needle = q.trim().toLowerCase()
  return list.filter((p) => {
    if (metal !== 'all' && p.categorySlug !== metal) return false
    if (!needle) return true
    const hay = `${p.name} ${p.description} ${p.grades.map((g) => g.name).join(' ')}`.toLowerCase()
    return hay.includes(needle)
  })
}
