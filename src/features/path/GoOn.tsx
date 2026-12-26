import { Link } from 'react-router'
import { pathOf, paths, type Step } from '@/lib/path'
import { isFor, useRoles } from '@/lib/roles'
import { useProgress } from '@/lib/useProgress'
import { NEXT } from '@/lib/wayBack'

/** Where the path goes on after an exercise or a video. If nothing is left behind it, then where you have left something out. */
export function useAfter(slug: string): Step | undefined {
  const progress = useProgress()
  const roles = useRoles()
  if (!progress || !roles) return
  const rows = progress.rows.filter((row) => isFor(row, roles))
  const path = Object.keys(paths).map((track) => pathOf(track, rows, progress.skipped)).find(({ steps }) => steps.some((step) => step.slug === slug))
  const left = path?.steps.filter((step) => step.slug === slug || (!step.done && !step.open && !step.skipped)) ?? []
  const at = left.findIndex((step) => step.slug === slug)
  return left[at + 1] ?? left.find((step) => step.slug !== slug)
}

/** At the end of an exercise: the next step of the path. */
export function GoOn({ slug, className = 'btn-primary', onClick }: { slug: string; className?: string; onClick?: () => void }) {
  const after = useAfter(slug)
  return after && <Link to={after.path} state={NEXT} onClick={onClick} className={`${className} whitespace-normal!`}>Next: {after.title}</Link>
}
