import { useEffect, useEffectEvent, useState, type ComponentType } from 'react'
import { load, PATIENCE, type Problem } from './teams'
import { Wall } from './Wall'

type Props = { name: string; version: string; onProblem: (reason: Problem['reason']) => void }

/** One version of one part. It shows it, or tells you once why that is not possible. For another version, give it another `key`. */
export function Remote({ name, version, onProblem }: Props) {
  const [Content, setContent] = useState<ComponentType>()
  const fail = useEffectEvent(onProblem)

  useEffect(() => {
    let isOpen = true
    /** The first one decides: the part, a mistake, the clock, or the page that does not need it any more. */
    function decide(then?: () => void) {
      if (!isOpen) return
      isOpen = false
      clearTimeout(timer)
      then?.()
    }
    const timer = setTimeout(() => decide(() => fail('late')), PATIENCE)
    load(name, version).then(
      (module) => decide(() => setContent(() => module.default)),
      () => decide(() => fail('missing')),
    )
    return () => decide()
  }, [name, version])

  return Content ? <Wall onBreak={() => onProblem('broken')}><Content /></Wall> : <p className="text-sm text-gray-500">Loading {name}…</p>
}
