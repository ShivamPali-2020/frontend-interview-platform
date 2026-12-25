import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { ai } from './src/ai/server.ts'

// IndexedDB is tied to the exact origin. A different port would look like lost progress.
const server = { host: 'localhost', port: 5173, strictPort: true }

export default defineConfig({
  plugins: [react(), tailwindcss(), ai()],
  server,
  preview: server,
  worker: { format: 'es' },
  // Found only when a whiteboard opens. Preparing it then would reload the page, in the middle of a call.
  optimizeDeps: { include: ['@excalidraw/excalidraw'] },
  build: { chunkSizeWarningLimit: 5000, rolldownOptions: { input: ['index.html', 'preview.html'] } },
})
