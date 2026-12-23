// Settings used only by the automated tests. They never touch the real database.
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const PORT = 3100
export const SMTP_PORT = 2525
export const MAIL_API_PORT = 2526
export const ADMIN_EMAIL = 'admin@csc-test.invalid'
export const ADMIN_PASSWORD = 'Test-Only-Pass-9472!'

export const testEnv = {
  ...process.env,
  NODE_ENV: 'production',
  SITE_URL: `http://localhost:${PORT}`,
  DATABASE_URI: `file:${path.join(root, 'data', 'test.db').replace(/\\/g, '/')}`,
  MEDIA_DIR: path.join(root, 'data', 'test-media'),
  PAYLOAD_SECRET: 'test-only-secret-not-for-production-0123456789abcdef',
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: String(SMTP_PORT),
  SMTP_USER: '',
  SMTP_PASS: '',
  SMTP_FROM: 'website@csc-test.invalid',
  ENQUIRY_TO: 'owner@csc-test.invalid',
  SHOW_DRAFTS: 'true',
  RATE_LIMIT_MAX: '1000',
  NODE_OPTIONS: '--no-deprecation',
}
