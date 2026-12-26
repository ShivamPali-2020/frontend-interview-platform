import { useSyncExternalStore } from 'react'
import { traffic } from './api'

/** For us, and not for visitors. */
export const Counter = () => <p className="rounded-xl bg-slate-800 px-4 py-2 text-sm text-white">Requests since the page was opened: <b className="tabular-nums">{useSyncExternalStore(traffic.subscribe, traffic.count)}</b></p>
