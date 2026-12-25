// Takes the photos in `public/` again: `pnpm exec node build/preview.ts`, after a change of `Billboard.tsx`. It needs Chrome.
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { chromium } from 'playwright-core'
import { build, type Rolldown } from 'vite'
import { cards } from './cards.ts'

const [{ output }] = (await build({
  configFile: false, logLevel: 'error', plugins: [react(), tailwindcss(), cards()], resolve: { tsconfigPaths: true }, define: { 'process.env.NODE_ENV': '"production"' },
  build: { write: false, lib: { entry: 'build/Billboard.tsx', name: 'billboard', formats: ['iife'] } },
})) as [Rolldown.RolldownOutput]

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } })
await page.setContent('<!doctype html><html lang="en" data-theme="day" data-calm><body></body></html>')
for (const file of output) {
  if (file.type === 'chunk') await page.addScriptTag({ content: file.code })
  else if (file.fileName.endsWith('.css')) await page.addStyleTag({ content: String(file.source) })
}
await page.evaluate(() => document.fonts.ready)
for (const [id, file] of [['#billboard', 'preview.png'], ['#icon', 'icon.png']] as const) await page.locator(id).screenshot({ path: `public/${file}` })
await browser.close()
