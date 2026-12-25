import type { DBCore, DBCoreMutateRequest, DBCoreTable, Middleware } from 'dexie'

/** Something that the server does not know yet. The id is the table and the key of the row, such as `lessons/props`. */
export type Unsent = { id: string; at: number }

let last = 0
/** The time, but never the same twice, and never older than what other devices have written, even if this clock is late. */
export const now = () => (last = Math.max(Date.now(), last + 1))
export const notBefore = (at: number) => void (last = Math.max(last, at))

/** What is saved in this browser only: your résumé, and the job that you want. */
export const isPrivate = (table: string, key: unknown) => table === 'drafts' && String(key).startsWith('interview-')

/**
 * Writes down every change of these tables in the table `changes`, in the same transaction. It sits below all functions that
 * save something, so none of them can forget it.
 */
export const track = (tables: string[]): Middleware<DBCore> => ({
  stack: 'dbcore',
  name: 'changes',
  create: (core) => ({
    ...core,
    transaction: (names, mode, options) => core.transaction(mode === 'readwrite' && names.some((name) => tables.includes(name)) ? [...new Set([...names, 'changes'])] : names, mode, options),
    table(name) {
      const table = core.table(name)
      if (!tables.includes(name)) return table
      return {
        ...table,
        async mutate(request) {
          // Afterwards, nobody would know what was in the range.
          const before = request.type === 'deleteRange' ? await keysIn(table, request) : []
          const result = await table.mutate(request)
          const keys = request.type === 'deleteRange' ? before : request.type === 'delete' ? request.keys : (result.results ?? [])
          const at = now()
          const values = keys.flatMap((key): Unsent[] => (key === undefined || isPrivate(name, key) ? [] : [{ id: `${name}/${key}`, at }]))
          if (values.length) await core.table('changes').mutate({ type: 'put', trans: request.trans, values })
          return result
        },
      }
    },
  }),
})

const keysIn = async (table: DBCoreTable, { trans, range }: Extract<DBCoreMutateRequest, { type: 'deleteRange' }>) =>
  (await table.query({ trans, values: false, query: { index: table.schema.primaryKey, range } })).result
