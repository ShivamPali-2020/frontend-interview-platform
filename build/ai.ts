import { execFile } from 'node:child_process'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { loadEnv, type Connect, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import { forward, isForeign, loginFor, refuse } from '../server/relay.ts'
import { Stop } from '../server/stop.ts'
import { PROVIDERS, providers, type Provider } from '../src/features/ai/config.ts'

const run = promisify(execFile)

/**
 * On your own computer, the keys in `.env.local` work without a login. The dev server reads them and does the same as the
 * relay of the website, so the browser never sees one. For services without a key here, the server of the website goes on.
 */
export function localAi(): Plugin {
  // Reads the file each time, so that a new key works at once.
  const install = ({ config, middlewares }: ViteDevServer | PreviewServer) =>
    void middlewares.use('/api/ai', relay((provider) => loadEnv(config.mode, config.root, PROVIDERS[provider].key)[PROVIDERS[provider].key] || undefined))
  return { name: 'local-ai', configureServer: install, configurePreviewServer: install }
}

/** Without a key, Claude also works with a sign-in of the `ant` command line tool, if there is one. */
const signedIn = () => run('ant', ['auth', 'print-credentials', '--access-token']).then(({ stdout }) => stdout.trim() || undefined, () => undefined)

async function loginOf(provider: Provider, keyOf: (provider: Provider) => string | undefined): Promise<[string, string] | undefined> {
  const key = keyOf(provider)
  if (key) return loginFor(provider, key)
  const token = provider === 'claude' && (await signedIn())
  return token ? ['authorization', `Bearer ${token}`] : undefined
}

async function services(keyOf: (provider: Provider) => string | undefined) {
  const logins = await Promise.all(providers.map((provider) => loginOf(provider, keyOf)))
  return providers.filter((_, i) => logins[i])
}

export function relay(keyOf: (provider: Provider) => string | undefined): Connect.NextHandleFunction {
  return async (req, res, next) => {
    const { host = '', origin } = req.headers
    const [, service, path = ''] = /^\/relay\/([a-z]+)\/([^?]*)/.exec(req.url!) ?? []
    const provider = providers.find((provider) => provider === service)
    if (req.url !== '/local' && !provider) return next()
    try {
      const login = provider && (await loginOf(provider, keyOf))
      if (provider && !login) return next()
      // Requests can cost money. Only the app may send one: no other website, and no practice code in its frame.
      const allowed = /^localhost:\d+$/.test(host) && !isForeign(req.method!, origin, `http://${host}`)
      // Leaving the page stops the answer, and with it the cost.
      const leaving = new AbortController()
      res.on('close', () => leaving.abort())
      const body = req.method === 'GET' ? undefined : (Readable.toWeb(req) as ReadableStream)
      const request = new Request(`http://${host}${req.url}`, { method: req.method, headers: req.headers as Record<string, string>, body, signal: leaving.signal, duplex: 'half' } as RequestInit)
      const answer = !allowed ? refuse(new Stop(403, 'Only this site may ask.')) : provider && login ? await forward(request, provider, path, login).catch(refuse) : Response.json(await services(keyOf))
      res.writeHead(answer.status, Object.fromEntries(answer.headers))
      await pipeline(Readable.fromWeb(answer.body as never), res)
    } catch {
      // The page is closed, or the service broke off. The browser notices the same.
      res.destroy()
    }
  }
}
