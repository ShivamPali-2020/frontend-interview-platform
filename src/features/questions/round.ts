import type { Answer } from '@/lib/db'
import type { Asked } from './load'

export const ROUND = 10
/** Seconds to answer one question. Ten of them make five minutes. */
export const EACH = 30
/** At most so many that you missed before. The others are new, as long as there are new ones. */
const MISSED = 4

/** Shuffles without changing the list. */
function mix<T>(list: T[], random: () => number) {
  const mixed = [...list]
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j]!, mixed[i]!]
  }
  return mixed
}

/** Questions with code need more time than half a minute. They only stand in the list. */
export const quick = (pool: Asked[]) => pool.filter(({ question }) => !question.more)

/** The questions of one round. */
export function roundOf(pool: Asked[], answers: Answer[], random = Math.random) {
  const verdict = new Map(answers.map((answer) => [answer.question, answer.known]))
  const mixed = mix(quick(pool), random)
  const missed = mixed.filter(({ question }) => verdict.get(question.q) === false)
  const fresh = mixed.filter(({ question }) => verdict.get(question.q) === undefined)
  const known = mixed.filter(({ question }) => verdict.get(question.q))
  return mix([...missed.slice(0, MISSED), ...fresh, ...missed.slice(MISSED), ...known].slice(0, ROUND), random)
}
