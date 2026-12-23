import { ProductPageView, productMetadata } from '@/lib/productPage'

type Props = { params: Promise<{ category: string; product: string; grade: string }> }

export async function generateMetadata({ params }: Props) {
  const { category, product, grade } = await params
  return productMetadata(category, product, grade)
}

export default async function Page({ params }: Props) {
  const { category, product, grade } = await params
  return <ProductPageView category={category} product={product} grade={grade} />
}
