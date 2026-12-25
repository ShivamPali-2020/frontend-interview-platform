import { useSearchParams } from 'react-router'
import { tracks } from '@/lib/registry'
import type { Asked } from './load'

/** What a question is about: the part of its course, or its idea. Where several topics come together (`mixed`), a topic without a course is one of them. */
export const partOf = ({ card, group }: Asked, mixed: boolean) => tracks[card.track]!.parts?.[card.part! - 1]?.title ?? ((!mixed && group) || tracks[card.track]!.title)

/** Buttons for level and topic, and the questions that fit. The choice is in the address, and `change` writes there. */
export function useFilters(questions: Asked[], mixed: boolean) {
  const [params, setParams] = useSearchParams()
  const [level, part] = [params.get('level'), params.get('part')]
  const pool = questions.filter((asked) => (!level || asked.question.level === level) && (!part || partOf(asked, mixed) === part))

  function change(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setParams(next, { replace: true })
  }
  const filter = (name: 'level' | 'part', every: string, values: string[]) => values.length > 1 && (
    <div role="group" aria-label={every} className="flex gap-2 text-sm [scrollbar-width:none] max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 sm:flex-wrap">
      {[null, ...values].map((value) => {
        const on = params.get(name) === value
        return <button key={value} aria-pressed={on} onClick={() => change({ [name]: value })} className={`shrink-0 rounded-full border-[1.5px] border-edge px-3.5 py-1 font-semibold transition-colors ${on ? 'bg-ink text-canvas' : 'bg-panel hover:bg-note hover:text-pen'}`}>{value ?? every}</button>
      })}
    </div>
  )
  const filters = <>{filter('level', 'All levels', ['Core', 'Senior', 'Advanced'])}{filter('part', 'All topics', [...new Set(questions.map((asked) => partOf(asked, mixed)))])}</>
  return { pool, filters, params, change, reset: () => change({ level: null, part: null }), chosen: `${level} ${part}` }
}
