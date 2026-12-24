import { motion } from 'motion/react'
import { useState } from 'react'
import { EventLoop } from '../EventLoop'
import { scripts, type Script } from '../scripts'

export function Loop() {
  const [index, setIndex] = useState(0)
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">What prints first?</h1>
      <p className="mt-3 text-muted">Call the order before you run it. Then watch where each piece of work waits.</p>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Choose a script">
        {scripts.map((s, i) => (
          <button key={s.title} aria-pressed={i === index} onClick={() => setIndex(i)} className={`relative rounded-full px-4 py-2 text-sm ${i === index ? 'text-canvas' : 'text-muted hover:text-ink'}`}>
            {i === index && <motion.span layoutId="script" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative font-medium">{s.title}</span>
          </button>
        ))}
      </div>
      <Round key={index} script={scripts[index]!} />
    </div>
  )
}

function Round({ script }: { script: Script }) {
  const [guess, setGuess] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const [ended, setEnded] = useState(false)
  // Alphabetical, so the starting order gives nothing away.
  const choices = script.output.toSorted()
  const complete = guess.length === choices.length
  const right = complete && guess.every((g, i) => g === script.output[i])

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <section>
        <p className="font-display text-2xl leading-snug text-balance">{script.story}</p>
        <h2 className="mt-6 mb-3 text-sm text-muted">Your prediction</h2>
        <ol className="space-y-2">
          {choices.map((_, i) => (
            <li key={i} className="flex h-10 items-center gap-3 rounded-lg border border-line bg-panel px-3 font-mono text-sm">
              <span className="text-faint">{i + 1}</span>
              {guess[i] && <motion.span layoutId={guess[i]} className="text-ink">{guess[i]}</motion.span>}
              {ended && guess[i] && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.12, type: 'spring' }} className={`ml-auto ${guess[i] === script.output[i] ? 'text-pass' : 'text-fail'}`}>
                  {guess[i] === script.output[i] ? 'Right' : `Was ${script.output[i]}`}
                </motion.span>
              )}
            </li>
          ))}
        </ol>
        <div className="mt-4 flex min-h-9 flex-wrap gap-2">
          {choices.filter((c) => !guess.includes(c)).map((c) => (
            <motion.button key={c} layoutId={c} disabled={running} whileTap={{ scale: 0.94 }} className="btn font-mono" onClick={() => setGuess([...guess, c])}>{c}</motion.button>
          ))}
        </div>
        {!running && (
          <div className="mt-4 flex items-center gap-3">
            <button className="btn-primary" disabled={!complete} onClick={() => setRunning(true)}>Run it</button>
            {guess.length > 0 && <button className="btn" onClick={() => setGuess([])}>Clear</button>}
          </div>
        )}
        {ended && (
          <motion.p role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-4 font-medium">
            {right ? 'You called it. Now explain why out loud.' : 'Step back through it and find the moment that surprised you.'}
          </motion.p>
        )}
      </section>
      {running ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <EventLoop script={script} onEnd={() => setEnded(true)} />
        </motion.div>
      ) : (
        <pre className="overflow-x-auto rounded-2xl border border-line bg-panel p-6 font-mono text-sm leading-8">{script.code.join('\n')}</pre>
      )}
    </motion.div>
  )
}
