import { use } from 'react'
import { Folder } from '@/design/Folder'
import { Code, Section } from '@/design/Text'
import { DefendIt } from '@/features/interview/Ring'
import { BriefPanel, type Review } from '@/lab/BriefPanel'
import { Editor } from '@/lab/Editor'
import { Results } from '@/lab/Results'
import { run } from '@/lab/run'
import { useCase } from '@/lab/useCase'
import type { Card } from '@/lib/registry'
import { loadProblem, loadSolution } from './load'

const review: Review = {
  subject: 'JavaScript solution',
  criteria: 'correctness, JavaScript fundamentals, readability, naming, architecture, complexity, performance, memory use, edge cases, error handling and production readiness',
  show: (code) => `\`\`\`js\n${code}\n\`\`\``,
}

export default function Problem({ card }: { card: Card }) {
  const problem = use(loadProblem(card))
  const state = useCase(problem.slug, problem.starter)
  const submit = () => state?.submit((code, stage) => run({ code, stage, tests: problem.tests, exports: problem.exports }))

  return (
    <div data-full className="workspace lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <BriefPanel
        item={problem}
        state={state}
        review={review}
        contract={
          <>
            <Section title="Interface"><Code>{problem.api}</Code></Section>
            <Section title="Example"><Code>{problem.example}</Code></Section>
          </>
        }
        reference={<Reference card={card} />}
      />
      {state && (
        <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[60vh_auto] gap-4 lg:grid-rows-[minmax(0,3fr)_minmax(0,2fr)]">
          <Folder
            label="Your code"
            tabs={['solution.js']}
            value="solution.js"
            actions={
              <>
                <button className="btn" onClick={() => state.replace(problem.starter)}>Reset</button>
                <button className="btn-primary" onClick={submit} disabled={state.running}>{state.running ? 'Running…' : 'Run checks ⌘↵'}</button>
              </>
            }
          >
            <Editor key={state.doc.version} value={state.doc.code} onChange={state.edit} onRun={submit} />
          </Folder>
          <Results result={state.result} running={state.running} solved={state.progress.unlocked} next={state.progress.solved && <DefendIt slug={problem.slug} />} />
        </div>
      )}
    </div>
  )
}

const Reference = ({ card }: { card: Card }) => (
  <div className="h-96 overflow-hidden rounded-xl border-[1.5px] border-line"><Editor value={use(loadSolution(card))} readOnly /></div>
)
