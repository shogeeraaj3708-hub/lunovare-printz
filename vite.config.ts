import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

/** Dev only: lets studio.html save rendered concept images into public/images. */
const studioSaver = (): Plugin => ({
  name: 'studio-saver',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__save', (req, res) => {
      const name = basename(new URL(req.url ?? '', 'http://localhost').searchParams.get('name') ?? '')
      if (req.method !== 'POST' || !/^[\w-]+\.(webp|jpg)$/.test(name)) {
        res.statusCode = 400
        return res.end()
      }
      const chunks: Buffer[] = []
      req.on('data', (c: Buffer) => chunks.push(c))
      req.on('end', () => {
        const file = join(server.config.root, 'public/images', name)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, Buffer.concat(chunks))
        res.end('ok')
      })
    })
  },
})

/** Social previews need an absolute URL, which only the deploy workflow knows. */
const socialImage = (): Plugin => ({
  name: 'social-image',
  transformIndexHtml(html) {
    const url = process.env.VITE_SITE_URL?.replace(/\/$/, '')
    return html.replace(
      '<!--social-->',
      url ? `<meta property="og:url" content="${url}/" /><meta property="og:image" content="${url}/images/social.jpg" /><link rel="canonical" href="${url}/" />` : '',
    )
  },
})

export default defineConfig({
  // Relative base: the same build works at username.github.io/any-repo-name/,
  // at a root domain, or on a custom domain, with nothing to configure.
  base: './',
  plugins: [react(), tailwindcss(), socialImage(), studioSaver()],
  build: { chunkSizeWarningLimit: 1100 },
})
