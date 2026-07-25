import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

const CONTENT_PAGES = ['/about', '/help'] as const

// Injects the production origin into static HTML (canonical, og:url, og:image,
// JSON-LD) and emits robots.txt + sitemap.xml. Set VITE_SITE_URL to the origin
// (e.g. https://kamsanuk.com); when unset, absolute URLs degrade to relative and
// the sitemap is skipped so nothing points at a guessed domain.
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
      const urls = ['/', ...CONTENT_PAGES]
      const body = urls
        .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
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
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          about: fileURLToPath(new URL('./about.html', import.meta.url)),
          help: fileURLToPath(new URL('./help.html', import.meta.url)),
        },
      },
    },
  }
})
