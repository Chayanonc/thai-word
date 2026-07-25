import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// Single source of truth for crawlable static pages. `file` is the build entry
// (rollup input) and `path` is the public URL (sitemap + canonical). Flat slugs
// only — root-level .html served extensionless via host cleanUrls — so we stay
// inside the SPA-fallback behavior already verified for /about and /help.
const PAGES = [
  { file: 'index.html', path: '/' },
  { file: 'about.html', path: '/about' },
  { file: 'help.html', path: '/help' },
  { file: 'articles.html', path: '/articles' },
  { file: 'activity-spelling-p1.html', path: '/activity-spelling-p1' },
  { file: 'end-of-class-thai-game.html', path: '/end-of-class-thai-game' },
  { file: 'no-prep-classroom-game.html', path: '/no-prep-classroom-game' },
] as const

// Injects the production origin into static HTML (canonical, og:url, og:image,
// JSON-LD) and emits robots.txt + sitemap.xml. Set VITE_SITE_URL to the origin
// (e.g. https://spelllab.porxdev.com); when unset, absolute URLs degrade to
// relative and the sitemap is skipped so nothing points at a guessed domain.
function seo(siteUrl: string): Plugin {
  const origin = siteUrl.replace(/\/$/, '')
  return {
    name: 'kamsanuk-seo',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE__', origin)
    },
    generateBundle() {
      const robots = origin
        ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
        : `User-agent: *\nAllow: /\n`
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })

      if (!origin) return
      const body = PAGES
        .map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`)
        .join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.VITE_SITE_URL ?? ''

  return {
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
      }),
      react(),
      tailwindcss(),
      seo(siteUrl),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      rollupOptions: {
        input: Object.fromEntries(
          PAGES.map(({ file }) => [
            file.replace(/\.html$/, ''),
            fileURLToPath(new URL(`./${file}`, import.meta.url)),
          ]),
        ),
      },
    },
  }
})
