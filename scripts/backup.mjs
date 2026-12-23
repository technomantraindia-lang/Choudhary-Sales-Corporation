// Makes a safe copy of the database and the uploaded pictures.
// Run it inside the container:  docker compose exec -T app node scripts/backup.mjs
// Old backups (older than KEEP_DAYS, default 14) are deleted.
import { createClient } from '@libsql/client'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const dbUrl = process.env.DATABASE_URI || 'file:./data/csc.db'
const mediaDir = path.resolve(process.env.MEDIA_DIR || 'media')
const outDir = path.resolve(process.env.BACKUP_DIR || 'backups')
const keepDays = Number(process.env.KEEP_DAYS || 14)
const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')

fs.mkdirSync(outDir, { recursive: true })
const dbFile = path.join(outDir, `csc-${stamp}.db`)
const client = createClient({ url: dbUrl })
await client.execute(`VACUUM INTO '${dbFile.replace(/\\/g, '/').replace(/'/g, "''")}'`)
client.close()

const mediaFile = path.join(outDir, `media-${stamp}.tgz`)
if (fs.existsSync(mediaDir)) execFileSync('tar', ['-czf', path.relative(mediaDir, mediaFile).replace(/\\/g, '/'), '.'], { cwd: mediaDir })

const cutoff = Date.now() - keepDays * 24 * 3600 * 1000
for (const f of fs.readdirSync(outDir)) {
  if (!/^(csc-|media-).*\.(db|tgz)$/.test(f)) continue
  const p = path.join(outDir, f)
  if (fs.statSync(p).mtimeMs < cutoff) fs.rmSync(p)
}
console.log(`Backup done: ${path.basename(dbFile)}${fs.existsSync(mediaFile) ? ` and ${path.basename(mediaFile)}` : ''}`)
