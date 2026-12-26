import { liveQuery } from 'dexie'
import { useSyncExternalStore } from 'react'
import { account, refresh } from './account'
import { api, ApiError, type Change, type Synced } from './api'
import { now } from './changes'
import { clearBrowser, countUnsent, getAttempts, getLessons, getRevisions, getSync, markForNewAccount, merge, outgoing, version, type SyncState } from './db'
import { forgetKeys } from './keys'
import { summaryOf } from './summary'

// Everything is saved in this browser first, and the app never waits for the server. This file brings both to the same state.

/** `stranger` means that this browser has the progress of another account. Then nothing moves until you decide. */
export type Sync = { busy: boolean; at?: number; problem?: string; stranger?: boolean }
let state: Sync = { busy: false }
const listeners = new Set<() => void>()
const listen = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
function show(next: Sync) {
  state = next
  for (const tell of listeners) tell()
}
export const useSync = () => useSyncExternalStore(listen, () => state)

/** Sends what is new here, and gets what is new elsewhere. Of all open tabs, only one does it at a time. */
export const sync = () => navigator.locks.request('sync', async () => {
  const { person } = await account()
  if (!person) return
  const saved = await getSync()
  if (saved && saved.user !== person.id) return show({ busy: false, stranger: true })
  show({ ...state, busy: true })
  try {
    await exchange(saved ?? { user: person.id, cursor: 0, version: version(), latest: 0 })
    show({ busy: false, at: Date.now() })
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    show({ busy: false, at: state.at, problem: error.message })
    // The login is over, for example because you deleted your account on another device.
    if (error.status === 401) await refresh()
  }
})

async function exchange(saved: SyncState) {
  // A newer version of the app may know tables that the older one ignored.
  let status = { ...saved, cursor: saved.version === version() ? saved.cursor : 0, version: version() }
  for (let first = true, more = true; ; first = false) {
    const { changes, sent } = await outgoing()
    const summary = await newSummary(status.summary)
    if (summary) changes.push(summary)
    if (!first && !more && !changes.length && !sent.length) return
    const news = await api<Synced>('POST', '/sync', { since: status.cursor, changes })
    status = { ...status, cursor: news.cursor, summary: summary?.value ?? status.summary }
    await merge(news.changes, sent, status)
    more = news.more
  }
}

/** What partners see. It is made here, because only the browser knows the rules. */
async function newSummary(sent?: string): Promise<Change | undefined> {
  const [attempts, revisions, lessons] = await Promise.all([getAttempts(), getRevisions(), getLessons()])
  const value = JSON.stringify(summaryOf({ attempts, revisions, lessons }))
  return value === sent ? undefined : { kind: 'summary', key: '', value, at: now() }
}

const SOON = 30_000

/** Runs as long as the page is open: at the start, a little after every change, and when you come back or leave. */
export function keepInSync() {
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = () => {
    clearTimeout(timer)
    timer = undefined
    void sync()
  }
  run()
  // Not after every key, because the free database allows only so many changes a day.
  liveQuery(countUnsent).subscribe((count) => {
    if (count) timer ??= setTimeout(run, SOON)
  })
  addEventListener('online', run)
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden ? await countUnsent() : Date.now() - (state.at ?? 0) > SOON) run()
  })
}

/** The next person here must not use the AI of the last one. */
async function forgetAll() {
  forgetKeys()
  await clearBrowser()
}

/** Signs out. With `clear`, this browser forgets your progress, for example because it is not yours. Then you start with a fresh page. */
export async function leave(clear: boolean) {
  await sync()
  if (clear && (await countUnsent())) throw new ApiError('Some of your progress is not on the server yet. Try again when you are online.', 0)
  await api('POST', '/auth/sign-out', {})
  if (clear) await forgetAll()
  await refresh()
  location.assign('/')
}

/** Everything on the server is gone at once. What is in this browser stays, and would go into the next account. */
export async function deleteAccount() {
  await api('DELETE', '/me')
  await markForNewAccount()
  await refresh()
}

/** Your decision about the progress of another account in this browser. */
export async function settle(decision: 'keep' | 'replace') {
  await (decision === 'keep' ? markForNewAccount() : forgetAll())
  show({ busy: false })
  await sync()
}
