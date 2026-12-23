/* eslint-disable @typescript-eslint/no-unused-vars, @next/next/no-img-element -- drops the options that only Next.js understands */
import React from 'react'

export default function Image({ src, alt, fill, sizes: _sizes, quality: _q, priority, style, ...rest }: Record<string, any>) {
  const cover: React.CSSProperties = fill ? { position: 'absolute', height: '100%', width: '100%', inset: 0 } : {}
  return <img src={src} alt={alt} loading={priority ? undefined : 'lazy'} decoding="async" style={{ ...cover, ...style }} {...rest} />
}
