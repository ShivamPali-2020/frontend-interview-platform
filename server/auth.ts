import { betterAuth } from 'better-auth'
import { getSessionCookie } from 'better-auth/cookies'
import type { Login, Person, Staff } from '../src/lib/api.ts'
import type { Env } from './env.ts'
import { isSigned } from './lock.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'

const DAY = 24 * 60 * 60
/** A login lasts this many seconds after the last visit. */
const STAY = 60 * DAY

/** Nobody but you can open an address on your own computer. There, a test login does without Google and GitHub. */
export const isLocal = (host: string) => /^localhost(:\d+)?$/.test(host)
export const siteOf = (host: string) => `${isLocal(host) ? 'http' : 'https'}://${host}`
export const secretOf = (env: Env, host: string) => env.AUTH_SECRET || (isLocal(host) ? 'only-for-your-own-computer-and-never-online' : undefined)

/** The services that people can sign in with. Each one works as soon as its two secrets are set. */
function services({ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET }: Env) {
  return {
    ...(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && { google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, prompt: 'select_account' as const } }),
    ...(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET && { github: { clientId: GITHUB_CLIENT_ID, clientSecret: GITHUB_CLIENT_SECRET } }),
  }
}

export const loginsOf = (env: Env, host: string): Login[] =>
  secretOf(env, host) ? [...(Object.keys(services(env)) as Login[]), ...(isLocal(host) ? ['test' as const] : [])] : []

/** The only addresses of Better Auth that are open. The last two answer only on your own computer. */
export const AUTH_PATHS = ['/sign-in/social', '/callback/:service', '/sign-out', '/error', '/sign-up/email', '/sign-in/email']

const create = (env: Env, host: string) =>
  betterAuth({
    appName: 'Engineering Gym',
    baseURL: siteOf(host),
    secret: secretOf(env, host),
    database: env.DB,
    socialProviders: services(env),
    emailAndPassword: { enabled: isLocal(host) },
    session: { expiresIn: STAY, updateAge: DAY },
    account: { updateAccountOnSignIn: false },
    databaseHooks: {
      user: { create: { before: async () => ((await siteFor(env)).rules.accounts ? undefined : false) } },
      // With these tokens, somebody could act for you at Google or GitHub. Nothing here needs them.
      account: { create: { before: async (account) => ({ data: { ...account, accessToken: null, refreshToken: null, idToken: null } }) } },
      // Where you are and which browser you use is nobody's business.
      session: { create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) } },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
      // Said on purpose, because the library would skip these checks during our tests.
      disableOriginCheck: false,
      disableCSRFCheck: false,
      // A test compares the tables with what the library wants. Doing it at every start would cost computing time.
      database: { validateSchema: false },
    },
  })

const known = new WeakMap<Env['DB'], Map<string, ReturnType<typeof create>>>()
export function authOf(env: Env, host: string) {
  if (!secretOf(env, host)) throw new Stop(404, 'This site has no login yet.')
  const hosts = known.get(env.DB) ?? new Map<string, ReturnType<typeof create>>()
  known.set(env.DB, hosts)
  const auth = hosts.get(host) ?? create(env, host)
  hosts.set(host, auth)
  return auth
}

type Known = { email: string; emailVerified: number; staff?: Staff | null }
/** The owner has the email address that is in the secret `OWNER`, and no table can change that. On your own computer, it is the test login with the name "Owner". */
export function staffOf(env: Env, host: string, { email, emailVerified, staff }: Known): Staff | undefined {
  const owner = isLocal(host) ? email === 'owner@example.com' : !!emailVerified && email.toLowerCase() === env.OWNER?.trim().toLowerCase()
  return owner ? 'owner' : (staff ?? undefined)
}

/**
 * Who is asking? The login library can tell, too, but it needs more computing time for that than a request has for free.
 * So this checks the signature of its cookie, and asks the database once. `until` is when the login ends.
 */
export async function personOf(env: Env, headers: Headers) {
  const [, token, signature] = /^(.+)\.(.+)$/.exec(getSessionCookie(headers) ?? '') ?? []
  const secret = secretOf(env, headers.get('host')!)
  const person =
    secret && token && (await isSigned(secret, token, signature!)) &&
    (await env.DB.prepare('SELECT user.id, user.name, user.image, user.email, user.emailVerified, user.staff, session.expiresAt AS until FROM session JOIN user ON user.id = session.userId WHERE session.token = ? AND session.expiresAt > ?')
      .bind(token, new Date().toISOString())
      .first<Person & Known & { until: string }>())
  if (!person) throw new Stop(401, 'Sign in first.')
  const { id, name, image, until } = person
  return { id, name, image, until, staff: staffOf(env, headers.get('host')!, person) }
}

/** For addresses that work without an account, too. */
export function nobody(error: unknown) {
  if (error instanceof Stop && error.status === 401) return undefined
  throw error
}

/** Once a day, a visit makes the login last longer. That is rare enough for the library. Returns the new cookie. */
export async function renew(env: Env, headers: Headers, until: string) {
  if (Date.parse(until) > Date.now() + (STAY - DAY) * 1000) return []
  return (await authOf(env, headers.get('host')!).api.getSession({ headers, returnHeaders: true })).headers.getSetCookie()
}
