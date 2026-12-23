'use client'

import { useEffect, useState } from 'react'

/**
 * Short bouncing-balls loader in the brand colours, once per visit. CSS alone makes it leave
 * (see .bouncer-loader), so it never waits for scripts. This component only removes it afterwards.
 */
export function Preloader() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const skip =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('seen')
    const timer = window.setTimeout(() => setVisible(false), skip ? 0 : 900)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div className="bouncer-loader" role="status" aria-label="Loading Choudhary Sales Corporation">
      <div className="bouncer-stage" aria-hidden="true">
        <div className="bouncer-col">
          <span className="bouncer-ball b1" />
          <span className="bouncer-shadow s1" />
        </div>
        <div className="bouncer-col">
          <span className="bouncer-ball b2" />
          <span className="bouncer-shadow s2" />
        </div>
        <div className="bouncer-col">
          <span className="bouncer-ball b3" />
          <span className="bouncer-shadow s3" />
        </div>
      </div>
      <span className="bouncer-brand">Choudhary Sales Corporation</span>
    </div>
  )
}
