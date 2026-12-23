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

