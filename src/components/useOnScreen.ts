'use client'
import { useEffect, useState, type RefObject } from 'react'

/** True while the element is on the screen, or almost. Galleries use it so that only the visible ones work. */
export function useOnScreen(ref: RefObject<Element | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}
