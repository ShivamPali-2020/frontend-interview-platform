import { betterAuth } from 'better-auth'
import { getSessionCookie } from 'better-auth/cookies'
import { emailOTP } from 'better-auth/plugins/email-otp'
import type { GithubProfile } from 'better-auth/social-providers'
import { NAMELESS, type Login, type Person, type Staff } from '../src/lib/api.ts'
import type { Env } from './env.ts'
import { hide, isHidden, isSigned } from './lock.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'

const DAY = 24 * 60 * 60
/** A login lasts this many seconds after the last visit. */
const STAY = 60 * DAY
/** A code by email lasts this long. After three wrong tries, it is worthless, too. */
export const CODE_MINUTES = 10

/** Nobody but you can open an address on your own computer. There, a test login does without Google and GitHub. */
export const isLocal = (host: string) => /^localhost(:\d+)?$/.test(host)
export const siteOf = (host: string) => `${isLocal(host) ? 'http' : 'https'}://${host}`
export const secretOf = (env: Env, host: string) => env.AUTH_SECRET || (isLocal(host) ? 'only-for-your-own-computer-and-never-online' : undefined)

/** The services that people can sign in with. Each one works as soon as its two secrets are set. */
function services(env: Env) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET } = env
  return {
    ...(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && { google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, prompt: 'select_account' as const } }),
    ...(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET && { github: { clientId: GITHUB_CLIENT_ID, clientSecret: GITHUB_CLIENT_SECRET, getUserInfo: ({ accessToken }: { accessToken?: string }) => githubUser(env, accessToken!) } }),
  }
}

/** GitHub knows all addresses of a person. If a confirmed one has an account here, for example from Google, it is theirs. */
async function githubUser({ DB }: Env, token: string) {
  const [person, addresses] = await Promise.all(['', '/emails'].map(async (path) => {
    const answer = await fetch(`https://api.github.com/user${path}`, { headers: { authorization: `Bearer ${token}`, 'user-agent': 'Engineering Gym' } })
    return answer.ok ? answer.json() : undefined
  })) as [GithubProfile?, { email: string; primary: boolean; verified: boolean }[]?]
  if (!person || !addresses?.length) return null
  const mine = addresses.toSorted((a, b) => Number(b.primary) - Number(a.primary)).map(({ email, verified }) => ({ email: email.toLowerCase(), verified }))
  const { results } = await DB.prepare('SELECT email FROM user WHERE email IN (SELECT value FROM json_each(?))').bind(JSON.stringify(mine.filter(({ verified }) => verified).map(({ email }) => email))).all<{ email: string }>()
  const { email, verified } = mine.find(({ email }) => results.some((known) => known.email === email)) ?? mine[0]!
  return { user: { name: person.name || person.login, email, image: person.avatar_url, emailVerified: verified }, data: person }
}

/** Codes by email work as soon as somebody can send them. On your own computer, they stand in the terminal. */
export const loginsOf = (env: Env, host: string): Login[] =>
  secretOf(env, host) ? [...(Object.keys(services(env)) as Login[]), ...(env.RESEND_API_KEY || isLocal(host) ? ['email' as const] : []), ...(isLocal(host) ? ['test' as const] : [])] : []

/** For the test login, only on your own computer. Everybody else goes through `passwords.ts`, which counts wrong passwords. */
const LOCAL_PATHS = ['/sign-up/email', '/sign-in/email']
/** The only addresses of Better Auth that are open. */
export const AUTH_PATHS = ['/sign-in/social', '/link-social', '/callback/:service', '/sign-in/email-otp', '/sign-out', '/error', ...LOCAL_PATHS]

/** With these tokens, somebody could act for you at Google or GitHub. Nothing here needs them. */
const withoutTokens = async <T extends object>(account: T) => ({ data: { ...account, accessToken: null, refreshToken: null, idToken: null } })

const create = (env: Env, host: string) =>
  betterAuth({
    appName: 'Engineering Gym',
    baseURL: siteOf(host),
    secret: secretOf(env, host),
    database: env.DB,
    socialProviders: services(env),
    emailAndPassword: {
      enabled: true,
      password: {
        hash: (password) => hide(secretOf(env, host)!, password),
        // The test login works also for somebody who has tried out a password of their own.
        verify: async ({ hash, password }) => (isLocal(host) && password === 'only-for-tests') || isHidden(secretOf(env, host)!, password, hash),
      },
    },
    disabledPaths: isLocal(host) ? [] : LOCAL_PATHS,
    session: { expiresIn: STAY, updateAge: DAY },
    // The same confirmed address is the same person, whichever way they come. A login with another address opens their account
    // only after they have connected it themselves, while they were signed in.
    account: { updateAccountOnSignIn: false, accountLinking: { allowDifferentEmails: true } },
    // `codes.ts` sends the codes, because it can say when that fails.
    plugins: [emailOTP({ expiresIn: CODE_MINUTES * 60, storeOTP: 'hashed', sendVerificationOTP: async () => {} })],
    // Whoever types an address may have no account. So the database never shows it.
    verification: { storeIdentifier: 'hashed' },
    databaseHooks: {
      user: { create: { before: async (user) => ((await siteFor(env)).rules.accounts ? { data: { ...user, name: user.name || NAMELESS } } : false) } },
      account: { create: { before: withoutTokens }, update: { before: withoutTokens } },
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

type Known = { username: string | null; email: string; emailVerified: number; staff?: Staff | null }
/** The owner has the email address that is in the secret `OWNER`, and no table can change that. On your own computer, it is the test login with the name "Owner". */
export function staffOf(env: Env, host: string, { email, emailVerified, staff }: Omit<Known, 'username'>): Staff | undefined {
  const owner = isLocal(host) ? email === 'owner@example.com' : !!emailVerified && email.toLowerCase() === env.OWNER?.trim().toLowerCase()
  return owner ? 'owner' : (staff ?? undefined)
}

/**
 * Who is asking? The login library can tell, too, but it needs more computing time for that than a request has for free.
 * So this checks the signature of its cookie, and asks the database once. `since` and `until` are when the login began and ends.
 */
export async function personOf(env: Env, headers: Headers) {
  const [, token, signature] = /^(.+)\.(.+)$/.exec(getSessionCookie(headers) ?? '') ?? []
  const secret = secretOf(env, headers.get('host')!)
  const person =
    secret && token && (await isSigned(secret, token, signature!)) &&
    (await env.DB.prepare('SELECT user.id, user.name, user.username, user.image, user.email, user.emailVerified, user.staff, session.createdAt AS since, session.expiresAt AS until FROM session JOIN user ON user.id = session.userId WHERE session.token = ? AND session.expiresAt > ?')
      .bind(token, new Date().toISOString())
      .first<Person & Known & { since: string; until: string }>())
  if (!person) throw new Stop(401, 'Sign in first.')
  const { id, name, username, image, since, until } = person
  return { id, name, username, image, token, since, until, staff: staffOf(env, headers.get('host')!, person) }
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
