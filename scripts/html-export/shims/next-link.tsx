/* eslint-disable @typescript-eslint/no-unused-vars -- drops the options that only Next.js understands */
import React from 'react'

export default function Link({ href, prefetch: _p, replace: _r, scroll: _s, ...rest }: { href: string } & Record<string, any>) {
  return <a href={href} {...rest} />
}
