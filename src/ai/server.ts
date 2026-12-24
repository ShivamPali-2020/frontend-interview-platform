import Anthropic from '@anthropic-ai/sdk'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { json } from 'node:stream/consumers'
import { loadEnv, type PreviewServer, type ViteDevServer } from 'vite'
import { MODEL, TASKS, type Question } from './config.ts'

// Where the API's own words do not help.
const SIMPLER: Record<number, string> = { 401: 'Claude does not accept this key.', 529: 'Claude has too much to do at the moment.' }

/** Passes questions from the app to Claude. It runs in the dev server, so the browser never sees the key. */
export function claude() {
  const install = ({ config, middlewares }: ViteDevServer | PreviewServer) => {
    // Without a key in `.env.local`, the SDK looks for a sign-in of the `ant` command line tool.
    const apiKey = loadEnv(config.mode, config.root, 'ANTHROPIC_').ANTHROPIC_API_KEY || undefined
    middlewares.use('/api/claude', relay(() => new Anthropic({ apiKey })))
  }
  return { name: 'claude', configureServer: install, configurePreviewServer: install }
}

/** `connect` makes a client. It runs again after every failure, because a client looks for a sign-in only once. */
export function relay(connect: () => Anthropic) {
  let client: Anthropic | undefined
  return async (req: IncomingMessage, res: ServerResponse) => {
    // Every request costs money. Only the app may send one: no other website, and no practice code in the preview.
    const { host = '', origin } = req.headers
    if (req.method !== 'POST' || !/^localhost:\d+$/.test(host) || origin !== `http://${host}`) return void res.writeHead(403).end('Only the app may ask.')

    try {
      client ??= connect()
      // Free, and shows whether the key works.
      if (req.url === '/status') return void res.end(JSON.stringify(await client.models.retrieve(MODEL)))

      const { task, system, messages, schema } = (await json(req)) as Question
      const { effort, cache } = TASKS[task]
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 32000,
        system,
        messages,
        output_config: { effort, format: schema && { type: 'json_schema', schema } },
        cache_control: cache ? { type: 'ephemeral' } : undefined,
        // If a safety check declines a question, another Claude model answers it in the same call.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      })
      // Leaving the page stops the answer, and with it the cost.
      res.on('close', () => stream.abort())
      for await (const event of stream) res.write(`${JSON.stringify(event)}\n`)
      res.end()
    } catch (error) {
      client = undefined
      if (res.headersSent) return void res.destroy()
      const [status, message] =
        error instanceof Anthropic.CredentialsError ? [401, 'There is no key yet.']
        : error instanceof Anthropic.APIError ? [error.status ?? 502, SIMPLER[error.status] ?? error.apiMessage ?? error.message]
        : [500, String(error)]
      res.writeHead(status).end(message)
    }
  }
}
