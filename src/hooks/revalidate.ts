import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/** Clears cached pages so admin edits show on the public site straight away. */
function refresh() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Not running inside Next.js (for example the seed script). Nothing to refresh.
  }
}

export const afterChangeRefresh: CollectionAfterChangeHook = ({ doc }) => {
  refresh()
  return doc
}
export const afterDeleteRefresh: CollectionAfterDeleteHook = ({ doc }) => {
  refresh()
  return doc
}
export const globalAfterChangeRefresh: GlobalAfterChangeHook = ({ doc }) => {
  refresh()
  return doc
}
