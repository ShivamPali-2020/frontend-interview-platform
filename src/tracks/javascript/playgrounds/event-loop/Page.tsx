import { motion } from 'motion/react'
import { useState } from 'react'
import { EventLoop } from './EventLoop'
import { scripts, type Script } from './scripts'

export default function Page({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0)
  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-16">
      <h1 className="title text-5xl sm:text-6xl">What prints first?</h1>
      <p className="mt-3 text-lg text-muted">Call the order before you run it. Then watch where each piece of work waits.</p>
      <div className="mt-8 flex flex-wrap gap-1.5" role="group" aria-label="Choose a script">
        {scripts.map((s, i) => (
          <button key={s.title} aria-pressed={i === index} onClick={() => setIndex(i)} className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${i === index ? 'text-canvas' : 'text-muted hover:text-ink'}`}>
            {i === index && <motion.span layoutId="script" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{s.title}</span>
          </button>
        ))}
      </div>
      <Round key={index} script={scripts[index]!} onDone={onDone} />
    </div>
  )
}

function Round({ script, onDone }: { script: Script; onDone: () => void }) {
  const [guess, setGuess] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const [ended, setEnded] = useState(false)
  // Alphabetical, so the starting order gives nothing away.
  const choices = script.output.toSorted()
  const complete = guess.length === choices.length
  const right = complete && guess.every((g, i) => g === script.output[i])

  return (
    <div className="rise mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <section>
        <p className="title text-2xl leading-snug">{script.story}</p>
        <h2 className="hand mt-6 mb-2 text-2xl text-accent">Your prediction</h2>
        <ol className="space-y-2">
          {choices.map((_, i) => (
            <li key={i} className="flex h-11 items-center gap-3 rounded-xl border-[1.5px] border-dashed border-edge bg-panel px-3 font-mono text-sm">
              <span className="text-muted">{i + 1}</span>
              {guess[i] && <motion.span layoutId={guess[i]}>{guess[i]}</motion.span>}
              {ended && guess[i] && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.12, type: 'spring' }} className={`ml-auto font-sans font-semibold ${guess[i] === script.output[i] ? 'text-pass' : 'text-fail'}`}>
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
          <p role="status" className="rise mt-4 text-lg font-bold">{right ? 'You called it. Now explain why out loud.' : 'Step back through it and find the moment that surprised you.'}</p>
        )}
      </section>
      {running ? (
        <div className="rise"><EventLoop script={script} onEnd={() => { setEnded(true); onDone() }} /></div>
      ) : (
        <pre className="sheet overflow-x-auto p-6 font-mono text-sm leading-8">{script.code.join('\n')}</pre>
      )}
    </div>
  )
}
