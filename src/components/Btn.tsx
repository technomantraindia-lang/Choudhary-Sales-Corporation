import React from 'react'
import Link from 'next/link'
import { Icon } from './Icon'

type Variant = 'red' | 'navy' | 'white' | 'ghost'

/** A link that looks like a button. Internal paths use the Next.js router; web addresses open in a new tab. */
export function Btn({
  href, variant = 'navy', children, arrow = true, small, className = '', ...rest
}: {
  href: string; variant?: Variant; children: React.ReactNode; arrow?: boolean; small?: boolean; className?: string
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const cls = `btn btn-${variant}${small ? ' btn-sm' : ''} ${className}`.trim()
  const inner = (
    <>
      <span>{children}</span>
      {arrow ? <Icon name="arrow" /> : null}
    </>
  )
  if (/^(https?:|tel:|mailto:)/.test(href)) {
    const external = href.startsWith('http')
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {inner}
      </a>
    )
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {inner}
    </Link>
  )
}
