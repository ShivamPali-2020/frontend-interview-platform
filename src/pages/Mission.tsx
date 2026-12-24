import { motion } from 'motion/react'
import { useParams } from 'react-router'
import { BriefPanel, Code, Results, Section, useCase } from '../Case'
import { Editor } from '../Editor'
import { missions, type Mission } from '../missions'
import { run } from '../runner/run'
import { hue } from '../Scene'

export default function MissionPage() {
  const { slug } = useParams()
  const mission = missions.find((m) => m.slug === slug)
  if (!mission) return <p className="p-6 text-muted">That mission does not exist.</p>
  return <Workspace key={mission.slug} mission={mission} />
}

const review = {
  subject: 'JavaScript solution',
  criteria: 'correctness, JavaScript fundamentals, readability, naming, architecture, complexity, performance, memory use, edge cases, error handling and production readiness',
  show: (code: string) => `\`\`\`js\n${code}\n\`\`\``,
}

function Workspace({ mission }: { mission: Mission }) {
  const state = useCase(mission.slug, mission.starter)
  if (!state) return null
  const { doc, running, result, progress } = state
  const submit = () => state.submit((code, stage) => run({ code, stage, tests: mission.tests, exports: mission.exports }))

  return (
    <div style={hue(mission.slug)} className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <BriefPanel
        item={mission}
        state={state}
        review={review}
        contract={
          <>
            <Section title="Interface"><Code>{mission.api}</Code></Section>
            <Section title="Example"><Code>{mission.example}</Code></Section>
          </>
        }
        reference={<div className="h-96 overflow-hidden rounded-lg border border-line"><Editor value={mission.solution} readOnly /></div>}
      />
      <section className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[auto_60vh_auto] lg:grid-rows-[auto_minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex items-center gap-3 border-b border-line px-4 py-2 text-sm">
          <span className="mr-auto font-mono text-muted">solution.js</span>
          <button className="btn" onClick={() => state.replace(mission.starter)}>Reset</button>
          <motion.button whileTap={{ scale: 0.95 }} className="btn-primary" onClick={submit} disabled={running}>{running ? 'Running…' : 'Run checks ⌘↵'}</motion.button>
        </div>
        <Editor key={doc.version} value={doc.code} onChange={state.edit} onRun={submit} />
        <Results result={result} running={running} solved={progress.unlocked} />
      </section>
    </div>
  )
}
