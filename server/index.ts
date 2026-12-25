import type { AddressInfo } from 'node:net'
import { httpServerHandler } from 'cloudflare:node'
import { env } from 'cloudflare:workers'
import { relay } from './ai.ts'
import { createApp } from './app.ts'

// The port only connects the two lines. Nothing outside can reach it.
const { port } = createApp(env).listen(0).address() as AddressInfo
const express = httpServerHandler({ port })

/** Everything goes to Express, except the answers of an AI. The reason is in `ai.ts`. */
export default {
  fetch: (request, env, context) => (new URL(request.url).pathname.startsWith('/api/ai/relay/') ? relay(request, env) : express.fetch!(request, env, context)),
} satisfies ExportedHandler<typeof env>
