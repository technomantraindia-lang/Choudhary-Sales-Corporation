// Every element of the website goes through here, so links and pictures get the right file names.
import * as R from 'react/jsx-runtime'
import { toFile } from '../links'

const fix = (type: unknown, props: Record<string, unknown>) => {
  if (typeof type !== 'string') return props
  let out = props
  for (const k of ['href', 'src', 'poster']) {
    const v = props[k]
    if (typeof v === 'string' && v.startsWith('/')) out = { ...out, [k]: toFile(v) }
  }
  return out
}
export const Fragment = R.Fragment
export const jsx = (t: any, p: any, k?: any) => R.jsx(t, fix(t, p) as any, k)
export const jsxs = (t: any, p: any, k?: any) => R.jsxs(t, fix(t, p) as any, k)
