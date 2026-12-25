import type { InferEnv, UnwrapConfig } from 'cf/config'
import type config from '../cloudflare.config.ts'

/** What Cloudflare gives to the server: the database (cloudflare.config.ts), and secrets that switch on the login (docs/deploy.md). */
export type Env = InferEnv<UnwrapConfig<typeof config>['worker']> & {
  /** Any long random text. It signs the logins and locks the AI keys. */
  AUTH_SECRET?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
}
