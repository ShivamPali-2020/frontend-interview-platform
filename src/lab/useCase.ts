import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { addAttempt, getAttempts, getDraft, getRevisions, progressOf, saveDraft } from '@/lib/db'
import type { RunResult } from './run'

/** What every exercise with a story, checks and a twist has. */
export type CaseBrief = {
  order: number
  title: string
  setting: string
  difficulty: 'Refresher' | 'Intermediate' | 'Advanced'
  minutes: number
  concepts: string[]
  story: string[]
  problem: string
  requirements: string[]
  constraints: string[]
  edgeCases: string[]
  twist: { story: string; requirements: string[] }
  discovery: string[]
  tradeoffs: string[]
  production: string[]
  interview: string[]
}

/** Draft, runs and progress of one exercise. Returns nothing until saved data has loaded. */
export function useCase(slug: string, starter: string) {
  const attempts = useLiveQuery(() => getAttempts(slug), [slug])
  const revisions = useLiveQuery(getRevisions)
  // `version` tells editors to reload when code is replaced from outside them.
  const [doc, setDoc] = useState<{ code: string; version: number }>()
  const code = useRef('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult & { runId: number }>()

  useEffect(() => {
    let active = true
    void getDraft(slug).then((draft) => {
      if (!active) return
      code.current = draft?.code ?? starter
      setDoc({ code: code.current, version: 0 })
    })
    return () => {
      active = false
    }
  }, [slug, starter])

  if (!attempts || !revisions || !doc) return
  const revision = revisions.find((r) => r.missionId === slug)
  const progress = progressOf(attempts, revision)

  function edit(next: string) {
    code.current = next
    void saveDraft(slug, next)
  }

  function replace(next: string) {
    if (!confirm('Replace the code in the editor? Earlier runs stay in Review.')) return
    edit(next)
    setResult(undefined)
    setDoc((d) => ({ code: next, version: d!.version + 1 }))
  }

  async function submit(run: (code: string, stage: 1 | 2) => Promise<RunResult>) {
    if (running) return
    setRunning(true)
    const submitted = code.current
    const stage = progress.twistOpen ? 2 : 1
    const outcome = await run(submitted, stage)
    setResult({ ...outcome, runId: Date.now() })
    setRunning(false)
    await addAttempt({
      missionId: slug,
      code: submitted,
      stage,
      passed: outcome.checks.filter((c) => c.pass).length,
      // A crash or stall never counts as a pass, even if every check so far succeeded.
      total: outcome.checks.length + (outcome.error ? 1 : 0),
    })
  }

  return { attempts, revision, progress, doc, running, result, edit, replace, submit }
}
export type CaseState = NonNullable<ReturnType<typeof useCase>>
