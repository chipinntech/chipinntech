import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { PAGES, SITE_URL } from './src/site/meta.js'

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

// Writes mission.html, energy.html and so on next to index.html, each with its
// own title, description and address, so search and shared links are correct.
function pagesHtml() {
  return {
    name: 'pages-html',
    enforce: 'post',
    generateBundle(_, bundle) {
      const home = PAGES['/']
      const source = String(bundle['index.html'].source)
      for (const [path, page] of Object.entries(PAGES)) {
        if (path === '/') continue
        this.emitFile({
          type: 'asset',
          fileName: `${path.slice(1)}.html`,
          source: source
            .replaceAll(escapeHtml(home.title), escapeHtml(page.title))
            .replaceAll(`content="${escapeHtml(home.description)}"`, `content="${escapeHtml(page.description)}"`)
            .replace(/(rel="canonical" href=")[^"]*/, `$1${SITE_URL}${path}`)
            .replace(/((?:og|twitter):url" content=")[^"]*/g, `$1${SITE_URL}${path}`),
        })
      }
      // The Ops Console installs as its own app and stays out of search.
      this.emitFile({
        type: 'asset',
        fileName: 'ops.html',
        source: source
          .replaceAll(escapeHtml(home.title), 'ChipInn Ops')
          .replace(/(name="robots" content=")[^"]*/, '$1noindex, nofollow')
          .replace(/\s*<link rel="canonical"[^>]*>/, '')
          .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
          .replace('content="width=device-width, initial-scale=1.0"', 'content="width=device-width, initial-scale=1.0, viewport-fit=cover"')
          .replace('/site.webmanifest', '/ops.webmanifest')
          .replace('href="/apple-touch-icon.png"', 'href="/ops-apple-touch-icon.png"')
          .replace('</head>', `  <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="ChipInn Ops" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  </head>`),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pagesHtml()],
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'vendor-icons'
          }
        },
      },
    },
  },
})

