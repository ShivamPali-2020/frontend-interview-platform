import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { cards } from './build/cards.ts'
import { ai } from './src/features/ai/server.ts'

// IndexedDB is tied to the exact address. A different port would look like lost progress.
// `null` is the frame without rights that runs practice code. It may load the scripts of this site, but not use the AI.
const server = { host: 'localhost', port: Number(process.env.PORT ?? 5173), strictPort: true, cors: { origin: 'null' } }
const SHARES = 6

export default defineConfig({
  plugins: [react(), tailwindcss(), cards(), ai()],
  resolve: { tsconfigPaths: true },
  server,
  preview: server,
  worker: { format: 'es' },
  // Found only when a whiteboard opens. Preparing it then would reload the page, in the middle of a call.
  optimizeDeps: { include: ['@excalidraw/excalidraw'] },
  build: { chunkSizeWarningLimit: 5000, rolldownOptions: { input: ['index.html', 'frame.html'] } },
  test: {
    // Written for bundlers: Node alone cannot import its parser.
    server: { deps: { inline: ['sucrase'] } },
    projects: [
      { extends: true, test: { name: 'unit', include: ['{src,build,server}/**/*.test.ts'], exclude: ['src/kinds/chapters/**'] } },
      // Chapters mostly wait, so several shares at once finish sooner.
      ...Array.from({ length: SHARES }, (_, i) => ({ extends: true as const, test: { name: `chapters-${i + 1}`, include: ['src/kinds/chapters/**/*.test.ts'], env: { SHARE: `${i}/${SHARES}` } } })),
    ],
  },
})
