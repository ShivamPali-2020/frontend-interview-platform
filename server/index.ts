import type { AddressInfo } from 'node:net'
import { httpServerHandler } from 'cloudflare:node'
import { env } from 'cloudflare:workers'
import { relay } from './ai.ts'
import { createApp } from './app.ts'
import { countVisit } from './visits.ts'

// The port only connects the two lines. Nothing outside can reach it.
const { port } = createApp(env).listen(0).address() as AddressInfo
const express = httpServerHandler({ port })

/** Everything goes to Express, except what would need too much computing time there. The reasons are in `ai.ts` and `visits.ts`. */
export default {
  fetch(request, env, context) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/ai/relay/')) return relay(request, env)
    return pathname === '/api/visits' ? countVisit(request, env) : express.fetch!(request, env, context)
  },
} satisfies ExportedHandler<typeof env>
