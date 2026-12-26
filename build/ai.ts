import { execFile } from 'node:child_process'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { loadEnv, type Connect, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import { isForeign, refuse } from '../server/relay.ts'
import { Stop } from '../server/stop.ts'
import { PROVIDERS, providers, type Provider } from '../src/features/ai/config.ts'

const run = promisify(execFile)

/**
 * On your own computer, the keys in `.env.local` work, too. The dev server reads them, and passes a question on together with
 * the key, so the browser never sees one of these. The website itself has nothing like it.
 */
export function localAi(): Plugin {
  // Reads the file each time, so that a new key works at once.
  const install = ({ config, middlewares }: ViteDevServer | PreviewServer) =>
    void middlewares.use('/api/ai', relay((provider) => loadEnv(config.mode, config.root, PROVIDERS[provider].key)[PROVIDERS[provider].key] || undefined))
  return { name: 'local-ai', configureServer: install, configurePreviewServer: install }
}

/** One path for questions, and free ones that only tell whether a key works. The addresses are fixed: no request can choose one. */
const ALLOWED = /^(POST (v1\/messages|chat\/completions)|GET (key|(v1\/)?models(\/[\w.:-]+)?))$/

/** Passes a question on, and hands the answer back piece by piece. */
async function forward(request: Request, service: Provider, path: string, key: string) {
  if (!ALLOWED.test(`${request.method} ${path}`)) throw new Stop(404, 'The relay does not know this address.')
  // Nothing else goes out: no cookies, and nothing about the browser.
  const headers = new Headers({ authorization: `Bearer ${key}` })
  for (const name of ['content-type', 'accept', 'anthropic-version', 'anthropic-beta']) if (request.headers.has(name)) headers.set(name, request.headers.get(name)!)
  // `manual`, because a redirect could carry the key to another address.
  const init = { method: request.method, headers, body: request.body, signal: request.signal, redirect: 'manual', duplex: 'half' } as RequestInit
  const answer = await fetch(`${PROVIDERS[service].base}/${path}${new URL(request.url).search}`, init)
  const back = new Headers({ 'cache-control': 'no-store' })
  for (const name of ['content-type', 'retry-after', 'x-should-retry']) if (answer.headers.has(name)) back.set(name, answer.headers.get(name)!)
  return new Response(answer.body, { status: answer.status, headers: back })
}

/** Without a key, Claude also works with a sign-in of the `ant` command line tool, if there is one. */
const signedIn = () => run('ant', ['auth', 'print-credentials', '--access-token']).then(({ stdout }) => stdout.trim() || undefined, () => undefined)

export function relay(written: (provider: Provider) => string | undefined): Connect.NextHandleFunction {
  const keyOf = async (provider: Provider) => written(provider) ?? (provider === 'claude' ? await signedIn() : undefined)
  async function services() {
    const keys = await Promise.all(providers.map(keyOf))
    return providers.filter((_, i) => keys[i])
  }
  return async (req, res, next) => {
    const { host = '', origin } = req.headers
    const [, service, path = ''] = /^\/relay\/([a-z]+)\/([^?]*)/.exec(req.url!) ?? []
    const provider = providers.find((provider) => provider === service)
    if (req.url !== '/local' && !provider) return next()
    try {
      const key = provider && (await keyOf(provider))
      // Requests can cost money. Only the app may send one: no other website, and no practice code in its frame.
      const allowed = /^localhost:\d+$/.test(host) && !isForeign(req.method!, origin, `http://${host}`)
      // Leaving the page stops the answer, and with it the cost.
      const leaving = new AbortController()
      res.on('close', () => leaving.abort())
      const body = req.method === 'GET' ? undefined : (Readable.toWeb(req) as ReadableStream)
      const request = new Request(`http://${host}${req.url}`, { method: req.method, headers: req.headers as Record<string, string>, body, signal: leaving.signal, duplex: 'half' } as RequestInit)
      const answer = !allowed ? refuse(new Stop(403, 'Only this site may ask.'))
        : !provider ? Response.json(await services())
        : key ? await forward(request, provider, path, key).catch(refuse) : refuse(new Stop(412, 'There is no key for it in .env.local.'))
      res.writeHead(answer.status, Object.fromEntries(answer.headers))
      await pipeline(Readable.fromWeb(answer.body as never), res)
    } catch {
      // The page is closed, or the service broke off. The browser notices the same.
      res.destroy()
    }
  }
}
