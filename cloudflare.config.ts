import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './server/index.ts' with { type: 'cf-worker' }

/** Where the site runs: one Cloudflare Worker with a database (docs/deploy.md). */
export default defineConfig(({ mode }) => ({
  worker: {
    name: 'engineering-gym',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint,
    // Only /api/* starts the Worker. Everything else is a file, and files are free.
    assets: { notFoundHandling: 'single-page-application', runWorkerFirst: ['/api/*'] },
    // Only errors are written down. Who opened which page is nobody's business.
    observability: { enabled: true, redactQueryString: true, logs: { invocationLogs: false } },
    env: {
      DB: bindings.d1({ name: 'gym' }),
      // It works only at Cloudflare and needs a login there, so `pnpm dev` and `pnpm preview` do without it.
      AI: mode === 'production' && bindings.ai(),
    },
  },
}))
