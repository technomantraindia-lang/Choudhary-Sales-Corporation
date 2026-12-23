// node render.mjs still <scene|all> <t> <w> <h> <spp> <out.png-dir>
// node render.mjs clip  <scene,..>  <frames> <fps> <w> <h> <spp> <outdir>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { once } from 'node:events'
const here = import.meta.dirname, FF = process.env.FFMPEG
const { chromium } = createRequire(path.join(process.env.SITE || process.cwd(), 'x.js'))('@playwright/test')
let sink = null
const srv = http.createServer(async (q, r) => { try {
  if (q.method === 'POST') { const t0 = Date.now(); const b = []; for await (const c of q) b.push(c); if (!sink.write(Buffer.concat(b))) await once(sink, 'drain'); r.end('ok'); if (process.env.PROF) console.log('post', Date.now() - t0); return }
  const f = path.join(here, path.basename(q.url.split('?')[0])); r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/html'); r.end(fs.readFileSync(f)) } catch (e) { r.statusCode = 500; r.end(String(e)) } })
srv.listen(0, '127.0.0.1'); await once(srv, 'listening')
const br = await chromium.launch({ headless: true, channel: 'chromium', args: ['--use-angle=' + (process.env.ANGLE || 'd3d11'), '--ignore-gpu-blocklist', '--enable-gpu'] })
const pg = await br.newPage(); pg.on('pageerror', (e) => { console.log('ERR', e.message); br.close().finally(() => process.exit(1)) }); pg.on('console', (m) => console.log(m.text()))
await pg.goto(`http://127.0.0.1:${srv.address().port}/tracer.html`); await pg.waitForFunction('window.ready', null, { timeout: 120000 })
console.log(await pg.evaluate('gpu')); const names = await pg.evaluate('sceneInfo')
const enc = (w, h, fps, args, out) => { const p = spawn(FF, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(fps), '-i', '-', '-vf', 'vflip', ...args, out], { stdio: ['pipe', 'inherit', 'inherit'] }); sink = p.stdin; return async () => { p.stdin.end(); const [c] = await once(p, 'close'); if (c) throw new Error('ffmpeg ' + c) } }
const [mode, sc, ...a] = process.argv.slice(2); const list = sc === 'all' ? names.map((_, i) => i) : sc.split(',').map(Number)
try {
  if (mode === 'still') { const [t, w, h, spp, out] = [Number(a[0]), +a[1], +a[2], +a[3], a[4]]; await pg.evaluate(([w, h]) => setup(w, h), [w, h])
    for (const i of list) { const t0 = Date.now(); await pg.evaluate(([i, t, s, k]) => renderFrame(i, t, s, 1, k), [i, t, spp, w > 2000 ? 8 : 2]); const ms = Date.now() - t0; const done = enc(w, h, 1, ['-frames:v', '1'], path.join(out, `${i}_${t}.png`)); await pg.evaluate(() => sendFrame().then(flush)); await done(); console.log(names[i], ms, 'ms') } }
  else { const [n, fps, w, h, spp, out] = [+a[0], +a[1], +a[2], +a[3], +a[4], a[5]]; await pg.evaluate(([w, h]) => setup(w, h), [w, h])
    for (const i of list) { const f = path.join(out, `${i}.mkv`); if (fs.existsSync(f)) continue; const done = enc(w, h, fps, ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-pix_fmt', 'yuv444p'], f + '.part.mkv')
      await pg.evaluate(([i, n, s, b, k]) => renderClip(i, n, s, b, k), [i, n, spp, i * 1000, w > 2000 ? 8 : 2]); await done(); fs.renameSync(f + '.part.mkv', f); console.log('DONE', names[i]) } }
} finally { await br.close(); srv.close() }
