/// <reference types="vite/client" />
import type { Env } from './env.ts'

const files = Object.entries(import.meta.glob<string>('./migrations/*.sql', { query: '?raw', import: 'default', eager: true })).sort()

/** Runs every file in `migrations/` that this database does not have yet. Each one runs completely or not at all. */
export async function migrate({ DB }: Env) {
  const done = async () => {
    const [, names] = await DB.batch<{ name: string }>([DB.prepare('CREATE TABLE IF NOT EXISTS migration (name TEXT PRIMARY KEY NOT NULL)'), DB.prepare('SELECT name FROM migration')])
    return names!.results.map((row) => row.name)
  }
  const before = await done()
  for (const [name, sql] of files.filter(([name]) => !before.includes(name))) {
    const statements = sql.replace(/--.*/g, '').split(';').filter((part) => part.trim())
    try {
      await DB.batch([...statements.map((part) => DB.prepare(part)), DB.prepare('INSERT INTO migration VALUES (?)').bind(name)])
    } catch (error) {
      // Another request may have done the same at the same time.
      if (!(await done()).includes(name)) throw error
    }
  }
}
