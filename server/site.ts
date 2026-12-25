import type { News, Rules } from '../src/lib/api.ts'
import type { Env } from './env.ts'

/** How the site works while nobody has changed anything at the front desk. */
export const USUAL: Rules = { free: true, calls: 20, messages: true, accounts: true }

/** What the team decided for everybody: what is switched on, and the note that hangs at the entrance. */
export async function siteFor({ DB }: Env): Promise<{ rules: Rules; news?: News }> {
  const { results } = await DB.prepare('SELECT key, value FROM site').all<{ key: string; value: string }>()
  const { rules, news } = Object.fromEntries(results.map(({ key, value }) => [key, JSON.parse(value)]))
  return { rules: { ...USUAL, ...rules }, news: news?.until > Date.now() ? news : undefined }
}

export const decide = ({ DB }: Env, key: 'rules' | 'news', value: unknown) => DB.prepare('INSERT OR REPLACE INTO site VALUES (?, ?)').bind(key, JSON.stringify(value)).run()
