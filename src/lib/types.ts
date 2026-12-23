export type Pic = { src: string; alt: string; width: number; height: number }

export type GradeView = {
  id: number
  slug: string
  name: string
  order: number
  series: string
  equivalent: string
  description: string
  uses: string
  density: number
  composition: { element: string; value: string }[]
  properties: { temper: string; tensileStrength: string; yieldStrength: string; elongation: string; brinellHardness: string; note: string } | null
}

export type RangeView = { min: number; max: number; default: number | null }
export type CalcShape = 'plate' | 'round' | 'square' | 'hex' | 'tube'
export type CalculatorView = {
  shape: CalcShape
  ranges: Partial<Record<'thickness' | 'width' | 'length' | 'diameter' | 'side' | 'acrossFlats' | 'outerDiameter', RangeView>>
}

export type ProductView = {
  id: number
  slug: string
  name: string
  description: string
  order: number
  categorySlug: string
  categoryName: string
  href: string
  images: Pic[]
  specs: { label: string; value: string }[]
  sizeRanges: { label: string; min: number | null; max: number | null; unit: string; text: string }[]
  calculator: CalculatorView | null
  grades: GradeView[]
  tempers: string[]
  applications: { title: string; text: string; image: Pic | null }[]
}

/** Lighter version of a product, sent to the products page in the browser. */
export type ProductCardView = {
  slug: string
  name: string
  description: string
  categorySlug: string
  categoryName: string
  href: string
  image: Pic | null
  images: Pic[]
  specs: { label: string; value: string }[]
  grades: { slug: string; name: string }[]
}

export type BlogView = {
  slug: string
  title: string
  category: string
  summary: string
  image: Pic | null
  publishedAt: string | null
  status: string
}
