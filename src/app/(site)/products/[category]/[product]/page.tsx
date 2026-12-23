import { ProductPageView, productMetadata } from '@/lib/productPage'

type Props = { params: Promise<{ category: string; product: string }> }

export async function generateMetadata({ params }: Props) {
  const { category, product } = await params
  return productMetadata(category, product)
}

export default async function Page({ params }: Props) {
  const { category, product } = await params
  return <ProductPageView category={category} product={product} />
}
