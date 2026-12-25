import type { Partner } from '@/lib/api'
import type { Summary } from '@/lib/summary'

type Seen = Omit<Summary, 'open'>
const NOTHING: Seen = { solved: {}, days: 0, last: 0 }

/** What a partner has done. Their browser wrote it, so nothing in it is certain. */
export function summaryFrom({ summary }: Pick<Partner, 'summary'>): Seen {
  try {
    const { solved, days, last } = { ...NOTHING, ...JSON.parse(summary ?? '{}') }
    return {
      solved: Object.fromEntries(Object.entries(solved ?? {}).filter((entry): entry is [string, number] => typeof entry[1] === 'number')),
      days: Number.isInteger(days) ? days : 0,
      last: Number.isInteger(last) ? last : 0,
    }
  } catch {
    return NOTHING
  }
}

/** The first name is enough for a sentence. */
export const firstName = ({ name }: { name: string }) => name.trim().split(/\s+/)[0]!
