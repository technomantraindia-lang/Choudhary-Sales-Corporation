// Starts everything the browser tests need: fresh test database, seed data, one admin,
// a local mail catcher, and the production server on port 3100.
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SMTPServer } from 'smtp-server'
import { simpleParser } from 'mailparser'
import { testEnv, PORT, SMTP_PORT, MAIL_API_PORT, ADMIN_EMAIL, ADMIN_PASSWORD } from './env.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const env = { ...testEnv, TEST_ADMIN_EMAIL: ADMIN_EMAIL, TEST_ADMIN_PASSWORD: ADMIN_PASSWORD }
const shell = process.platform === 'win32'

for (const f of ['test.db', 'test.db-wal', 'test.db-shm', 'test.db-journal']) fs.rmSync(path.join(root, 'data', f), { force: true })
fs.rmSync(testEnv.MEDIA_DIR, { recursive: true, force: true })
fs.mkdirSync(path.join(root, 'data'), { recursive: true })

function run(label, args) {
  console.log(`[tests] ${label}`)
  return new Promise((resolve) => {
    const p = spawn('npx', args, { cwd: root, env, stdio: 'inherit', shell })
    p.on('exit', (code) => {
      if (code !== 0) {
        console.error(`[tests] step failed: ${label}`)
        process.exit(1)
      }
      resolve()
    })
  })
}
// Mail catcher: SMTP on 2525, list of received mails as JSON on 2526
const mails = []
const smtp = new SMTPServer({
  authOptional: true,
  disabledCommands: ['STARTTLS'],
  onData(stream, _session, cb) {
    simpleParser(stream)
      .then((m) => {
        mails.push({ to: m.to?.text, from: m.from?.text, replyTo: m.replyTo?.text, subject: m.subject, text: m.text, html: m.html })
        cb()
      })
      .catch(cb)
  },
})
smtp.listen(SMTP_PORT, '127.0.0.1')
http
  .createServer((req, res) => {
    if (req.method === 'DELETE') mails.length = 0
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(mails))
  })
  .listen(MAIL_API_PORT, '127.0.0.1')

await run('apply migrations', ['payload', 'migrate'])
await run('seed data', ['payload', 'run', 'scripts/seed.ts'])
await run('create test admin', ['payload', 'run', 'scripts/create-test-admin.ts'])

console.log('[tests] starting production server')
const server = spawn('npx', ['next', 'start', '-p', String(PORT)], { cwd: root, env, stdio: 'inherit', shell })
const stop = () => { try { spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { shell }) } catch {} process.exit(0) }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
server.on('exit', (c) => process.exit(c ?? 0))
