import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { claude } from './src/ai/server.ts'

// IndexedDB is tied to the exact origin. A different port would look like lost progress.
const server = { host: 'localhost', port: 5173, strictPort: true }

export default defineConfig({
  plugins: [react(), tailwindcss(), claude()],
  server,
  preview: server,
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 5000, rolldownOptions: { input: ['index.html', 'preview.html'] } },
})
