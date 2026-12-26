import { chromium } from 'playwright-core'
import { build, type Rolldown } from 'vite'
import type * as lab from '../src/lab/frame/pages'

declare global {
  interface Window { lab: typeof lab; setWidth: (pixels: number) => Promise<void> }
}

/** For tests about CSS: the Chrome of this computer, because jsdom has no layout. Nothing where there is none, and then these tests are skipped. The pipeline never skips them. */
export async function startChrome() {
  const browser = await chromium.launch({ channel: 'chrome' }).catch((error) => { if (process.env.CI) throw error })
  if (!browser) return
  // The same code as in the locked frame.
  const [{ output }] = (await build({
    configFile: false, logLevel: 'error', build: { write: false, minify: false, lib: { entry: 'src/lab/frame/pages.ts', name: 'lab', formats: ['iife'] } },
  })) as [Rolldown.RolldownOutput]
  return {
    close: () => browser.close(),
    /** A window with `lab.show` and `lab.check`. `setWidth` does what the slider of the preview does. */
    async open(size: { width: number; height: number }) {
      const page = await browser.newPage({ viewport: size })
      await page.setContent('<!doctype html><html lang="en"><head></head><body></body></html>')
      await page.addScriptTag({ content: output[0].code })
      await page.exposeFunction('setWidth', (width: number) => page.setViewportSize({ ...size, width }))
      return page
    },
  }
}
