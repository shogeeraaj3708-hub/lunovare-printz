/**
 * Serves dist/ the way GitHub Pages does: under /<repo-name>/, with a 404 for
 * anything outside it. Catches asset paths that would break once deployed.
 * Run `npm run build` first, then `npm run preview:pages`.
 */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'

const root = resolve(import.meta.dirname, '../dist')
const base = '/lunovare-printz/'
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' }

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  if (path === '/') return res.writeHead(302, { location: base }).end()
  let file = path.startsWith(base) ? normalize(join(root, path.slice(base.length) || 'index.html')) : ''
  if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end('404')
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
}).listen(4173, '127.0.0.1', () => console.log(`http://localhost:4173${base}`))
