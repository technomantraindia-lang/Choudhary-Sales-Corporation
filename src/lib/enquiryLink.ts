type P = { slug: string; categorySlug: string }

/** Link to the contact form with the product (and grade) already filled in. */
export function enquiryHref(p: P, all: P[], gradeSlug?: string) {
  const dup = all.filter((x) => x.slug === p.slug).length > 1
  const ref = dup ? `${p.categorySlug}/${p.slug}` : p.slug
  const qs = new URLSearchParams({ product: ref })
  if (gradeSlug) qs.set('grade', gradeSlug)
  return `/contact?${qs.toString()}`
}
