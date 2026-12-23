// Used by the automated tests only. Creates one admin user from environment variables.
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  const email = process.env.TEST_ADMIN_EMAIL
  const password = process.env.TEST_ADMIN_PASSWORD
  if (!email || !password) throw new Error('TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD are required')
  const payload = await getPayload({ config })
  const found = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
  if (!found.docs.length) await payload.create({ collection: 'users', data: { email, password } as never })
  console.log('test admin ready')
  process.exit(0)
}
await main()
