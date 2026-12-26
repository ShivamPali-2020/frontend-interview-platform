import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { localAi } from './build/ai.ts'
import { cards } from './build/cards.ts'
import { whiteboardFonts } from './build/fonts.ts'
import { practiceFrame } from './build/frame.ts'
import { heads } from './build/heads.ts'
import { inParts } from './build/parts.ts'

// IndexedDB is tied to the exact address. A different port would look like lost progress.
// `null` is the frame without rights that runs practice code. It may load the scripts of this site, but not use the AI.
const server = { host: 'localhost', port: Number(process.env.PORT ?? 5173), strictPort: true, cors: { origin: 'null' } }

export default defineConfig({
  plugins: [react(), tailwindcss(), cards(), whiteboardFonts(), practiceFrame(), heads(), localAi(), !process.env.VITEST && cloudflare({ types: { generate: false }, inspectorPort: false })],
  resolve: { tsconfigPaths: true },
  server,
  preview: server,
  worker: { format: 'es' },
  // Found only when a whiteboard opens. Preparing it then would reload the page, in the middle of a call.
  optimizeDeps: { include: ['@excalidraw/excalidraw'] },
  build: {
    chunkSizeWarningLimit: 5000,
    // The first versions that know `light-dark()`. For older ones, the build replaces it, and then notes lose their light colours at night.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
  },
  test: {
    // Written for bundlers: Node alone cannot import its parser.
    server: { deps: { inline: ['sucrase'] } },
    // Vitest empties CSS files. In exercises, they are the task.
    css: { include: [/\/src\/tracks\//] },
    // Only for what hangs. On a busy computer, everything needs long, and a red test stops a release.
    testTimeout: 30_000,
    hookTimeout: 60_000,
    projects: [
      { extends: true, test: { name: 'unit', include: ['{src,build,server}/**/*.test.{ts,tsx}'], exclude: ['src/kinds/**'] } },
      ...inParts('problems', 3),
      ...inParts('apps', 11),
      ...inParts('chapters', 6),
      ...inParts('designs', 2),
      ...inParts('pages', 1),
    ],
  },
})
