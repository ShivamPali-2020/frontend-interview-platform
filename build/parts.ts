// Exercises mostly wait for timers. So the tests of a kind run in several parts at once, and each part takes every n-th exercise.

/** For `vite.config.ts`: the parts of one kind. */
export const inParts = (kind: string, parts: number) =>
  Array.from({ length: parts }, (_, i) => ({ extends: true as const, test: { name: `${kind}-${i + 1}`, include: [`src/kinds/${kind}/*.test.ts`], env: { PART: `${i}/${parts}` } } }))

const [part = 0, parts = 1] = (process.env.PART ?? '0/1').split('/').map(Number)
export const firstPart = part === 0
/** For the tests: what belongs to this part. With a `shift`, the second test of a slow exercise goes to another part. */
export const mine = <T>(items: T[], shift = 0) => items.filter((_, i) => (i + shift) % parts === part)
