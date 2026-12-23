import { useSyncExternalStore } from 'react'
import { toFile } from '../links'

// The address the page thinks it has. A page opened by double-click (file://) may not change its real
// address, so the filters work from this copy and the real address follows when the browser allows it.
let search = ''
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())

if (typeof window !== 'undefined') {
  search = window.location.search
  for (const name of ['pushState', 'replaceState'] as const) {
    const original = window.history[name].bind(window.history)
    window.history[name] = (state: unknown, title: string, url?: string | URL | null) => {
      const target = toFile(String(url ?? ''))
      search = target.includes('?') ? target.slice(target.indexOf('?')) : ''
      try { original(state, title, target) } catch { /* not allowed for files on disk */ }
      emit()
    }
  }
  window.addEventListener('popstate', () => { search = window.location.search; emit() })
}

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useSearchParams = () => new URLSearchParams(useSyncExternalStore(subscribe, () => search, () => ''))
export const usePathname = () => (globalThis as any).__CSC_PATH__ as string
export const notFound = () => { throw new Error('not found') }
