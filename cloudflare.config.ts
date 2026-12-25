import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './server/index.ts' with { type: 'cf-worker' }
import { DOMAIN } from './src/lib/address.ts'

/** Where the site runs: one Cloudflare Worker with a database (docs/deploy.md). */
export default defineConfig(({ mode }) => ({
  worker: {
    name: 'engineering-gym',
    // The only address. With one of its own, the Worker has none at workers.dev.
    domains: [DOMAIN],
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint,
    // Only /api/* starts the Worker. Everything else is a file, and files are free. The build makes one for each page (`build/heads.ts`), and `pnpm dev` has only the first.
    assets: { notFoundHandling: mode === 'development' ? 'single-page-application' : '404-page', runWorkerFirst: ['/api/*'] },
    // Only errors are written down. Who opened which page is nobody's business.
    observability: { enabled: true, redactQueryString: true, logs: { invocationLogs: false } },
    env: {
      DB: bindings.d1({ name: 'gym' }),
      // It works only at Cloudflare and needs a login there, so `pnpm dev` and `pnpm preview` do without it.
      AI: mode === 'production' && bindings.ai(),
    },
  },
}))
