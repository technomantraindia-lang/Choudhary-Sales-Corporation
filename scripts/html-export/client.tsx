import { createRoot, hydrateRoot } from 'react-dom/client'
import { data } from './shims/data'
import { render } from './app'
import type { Route } from './links'

async function start() {
  const root = document.getElementById('root')!
  const route = JSON.parse(document.body.dataset.route!) as Route
  const q = Object.fromEntries(new URLSearchParams(window.location.search))
  let custom = Object.keys(q).length > 0
  if (route.page === 'product' && q.grade) {
    const p = data().products.find((x) => x.categorySlug === route.category && x.slug === route.product)
    if (p?.grades.some((g) => g.slug === q.grade)) route.grade = q.grade
  }
  if (!['products', 'product', 'contact'].includes(route.page)) custom = false
  const ui = await render(route, q)
  // The file holds the plain page. With a filter, grade or product in the address it has to be drawn again.
  if (custom) createRoot(root).render(ui)
  else hydrateRoot(root, ui)
}
start()
