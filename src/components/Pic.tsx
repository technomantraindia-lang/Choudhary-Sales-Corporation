import React from 'react'
import Image from 'next/image'
import type { Pic as PicType } from '@/lib/types'

/** Fills its (position: relative) parent. Shows a neutral branded tile when there is no picture. */
export function Pic({ pic, sizes, priority, className, style, alt }: { pic: PicType | null | undefined; sizes: string; priority?: boolean; className?: string; style?: React.CSSProperties; alt?: string }) {
  if (!pic) {
    return (
      <div className="pic-tile" style={{ position: 'absolute', inset: 0, ...style }} role="img" aria-label={alt || 'Product photo not yet available'}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark-sm.jpg" alt="" width={64} height={55} />
      </div>
    )
  }
  return (
    <Image
      src={pic.src}
      alt={alt ?? pic.alt}
      fill
      sizes={sizes}
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
      style={{ objectFit: 'cover', ...style }}
      quality={90}
    />
  )
}
