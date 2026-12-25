import { useLiveQuery } from 'dexie-react-hooks'
import { getSetting, saveSetting } from './db'
import { tracks, type Card } from './registry'

export type Role = 'frontend' | 'backend' | 'testing'

/** What people train for: the plates for the bar. One with `soon` is not complete yet, and says what is coming. */
export const ROLES: Record<Role, { title: string; about: string; soon?: string }> = {
  frontend: { title: 'Frontend', about: 'what people see and touch' },
  backend: { title: 'Backend', about: 'what stands behind it', soon: 'Node.js, databases, and system design with Kafka' },
  testing: { title: 'Testing', about: 'what could go wrong', soon: 'Test basics, Playwright, API tests, and Java' },
}
export const roleNames = Object.keys(ROLES) as Role[]

/** Online, only a complete plate goes on the bar. While you develop, you can try all of them. */
export const isReady = (role: Role) => !ROLES[role].soon || import.meta.env.DEV

/** The names of the plates on the bar. Frontend and backend together are "Full stack". */
export const nameOf = (roles: Role[]) => roleNames.filter((role) => roles.includes(role)).map((role) => ROLES[role].title).join(' + ').replace('Frontend + Backend', 'Full stack')

/** The topics of these roles, in order. One that they share is there once, and what is still to come is not among them. */
export const stackOf = (roles: Role[]) => Object.keys(tracks).filter((slug) => !tracks[slug]!.soon && tracks[slug]!.roles.some((role) => roles.includes(role)))

/** Whether an exercise is for these roles. If you open a topic that none of them has, you see all of it. */
export const isFor = ({ track, roles: own }: Card, roles: Role[]) => !own || own.some((role) => roles.includes(role)) || !tracks[track]!.roles.some((role) => roles.includes(role))

/** In the order of the rack, and never empty. */
function onBar(wanted: readonly string[] = []): Role[] {
  const ready = roleNames.filter((role) => wanted.includes(role) && isReady(role))
  return ready.length ? ready : ['frontend']
}

let last: Role[] | undefined
/** The plates on your bar. Nothing until the saved ones have loaded for the first time. */
export const useRoles = () => useLiveQuery(async () => (last = onBar(await getSetting('roles'))), [], last)

export const saveRoles = (roles: Role[]) => saveSetting('roles', roles)
/** For a link such as `/?train=backend`. Whoever has chosen before keeps those plates, too. */
export const addRoles = async (wanted: string[]) => saveRoles(onBar([...((await getSetting('roles')) ?? []), ...wanted]))
