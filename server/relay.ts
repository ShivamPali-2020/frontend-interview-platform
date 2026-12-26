import { Stop } from './stop.ts'

/** A browser says which site asks. It leaves that out only when a page reads something from its own site. */
export const isForeign = (method: string, origin: string | null | undefined, site: string) => (origin ? origin !== site : method !== 'GET' && method !== 'HEAD')

/** Errors of our own address look like those of an AI service. `gym` tells them apart. */
export function refuse(error: unknown) {
  if (!(error instanceof Stop)) console.error(error)
  const { status, message } = error instanceof Stop ? error : { status: 502, message: 'The service does not answer.' }
  return Response.json({ error: { message, gym: status } }, { status, headers: { 'x-should-retry': 'false' } })
}
