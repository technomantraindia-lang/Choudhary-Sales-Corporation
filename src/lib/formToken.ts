import crypto from 'crypto'

// A signed time stamp placed in the form when the page is built. The server uses it to see how long the form was open.
const secret = () => process.env.PAYLOAD_SECRET || 'dev'

export function makeFormToken(): string {
  const ts = Date.now().toString()
  const sig = crypto.createHmac('sha256', secret()).update(ts).digest('hex').slice(0, 24)
  return `${ts}.${sig}`
}

/** Returns milliseconds since the form was shown, or null if the token is missing or forged. */
export function formAge(token: unknown): number | null {
  if (typeof token !== 'string') return null
  const [ts, sig] = token.split('.')
  if (!ts || !sig || !/^\d+$/.test(ts)) return null
  const expect = crypto.createHmac('sha256', secret()).update(ts).digest('hex').slice(0, 24)
  const a = Buffer.from(sig)
  const b = Buffer.from(expect)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  return Date.now() - Number(ts)
}
