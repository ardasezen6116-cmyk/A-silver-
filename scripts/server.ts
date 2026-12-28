import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { watch } from 'node:fs'
import { extname, resolve } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
async function build() {
  const result = await promisify(execFile)(process.execPath, ['scripts/build.ts'])
  console.log(result.stdout.trim())
}
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.json': 'application/json',
}
export function server(root = 'dist') {
  return createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname)
      const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''))
      if (!file.startsWith(resolve(root) + '/')) throw Error()
      const buffer = await readFile(file)
      res.writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control': 'no-cache',
        'Content-Security-Policy':
          "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
      })
      res.end(buffer)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(await readFile(root + '/404.html').catch(() => 'Sayfa bulunamadı'))
    }
  })
}
if (import.meta.main) {
  const dev = process.argv.includes('--dev')
  if (dev) {
    await build()
    let pending = Promise.resolve()
    let timer: NodeJS.Timeout
    for (const path of ['src', 'data', 'originals', 'assets/editorial'])
      watch(path, () => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          pending = pending.then(() => build()).catch((e) => console.error(e.message))
        }, 180)
      })
  }
  const port = Number(process.env.PORT || (dev ? 4321 : 4322))
  server().listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
}
