import { motion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Cross, Tick } from '@/design/board'
import { useCalm } from '@/design/look'
import { Play } from '@/lab/Play'
import { isGiven, NOTHING, ON, type Prints } from './load'

/** Every line gets a moment of its own, although the code prints all of them at once. */
const BEAT = 280
/** If nothing arrives for so long, the code has not started here. */
const PATIENCE = 8000

const Line = ({ text }: { text: string }) => (text === NOTHING ? <span className="hand text-xl leading-none">nothing</span> : text)

/** You put the lines of a console in order. Then the code runs, and each line lands next to yours. */
export function Console({ puzzle: { files, lines, choices }, onEnd }: { puzzle: Prints; onEnd: (right: boolean) => void }) {
  const calm = useCalm()
  const wanted = lines.filter((line) => !isGiven(line))
  const [guess, setGuess] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const [printed, setPrinted] = useState<string[]>([])
  const [silent, setSilent] = useState(false)
  const [shown, setShown] = useState(0)
  const list = useRef<HTMLOListElement>(null)
  const full = guess.length === wanted.length
  const ended = running && shown === lines.length

  /** Where nothing should appear, nothing arrives. So these places follow the line before. */
  function print(more: string[]) {
    setPrinted((all) => {
      const next = [...all, ...more]
      while (lines[next.length] === NOTHING) next.push(NOTHING)
      return next
    })
  }

  function start() {
    print([])
    setRunning(true)
    // On a phone, the button is far below the first line.
    list.current!.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    if (!running || ended) return
    const late = shown < printed.length
    const timer = setTimeout(() => {
      if (late) return setShown(shown + 1)
      setSilent(true)
      setPrinted(lines)
    }, late ? (calm ? 0 : BEAT) : PATIENCE)
    return () => clearTimeout(timer)
  }, [running, ended, shown, printed, calm, lines])

  const finish = useEffectEvent(() => onEnd(guess.every((line, i) => line === wanted[i])))
  useEffect(() => { if (ended) finish() }, [ended])

  return (
    <div>
      <h3 className="hand mb-2 text-2xl text-accent">{running ? 'The real console' : 'Your console'}</h3>
      <ol ref={list} className="sheet scroll-mt-(--header) divide-y-[1.5px] divide-line overflow-hidden">
        {lines.map((line, i) => {
          if (isGiven(line)) return <li key={i} className={`hand bg-raised px-4 py-1.5 text-xl transition-opacity ${running && i >= shown ? 'opacity-40' : ''}`}>{line === ON ? 'and so on' : line.slice(1, -1)}</li>
          const n = lines.slice(0, i).filter((line) => !isGiven(line)).length
          const real = running && i < shown ? printed[i] : undefined
          const right = guess[n] === line
          return (
            <li key={i} className="flex min-h-12 items-center gap-3 px-4 py-2 font-mono text-sm">
              <span className="hand w-5 shrink-0 text-lg leading-none text-faint">{n + 1}</span>
              {real === undefined ? guess[n] !== undefined && <motion.span key={`${n} yours`} initial={calm ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: running ? 0.45 : 1 }} className="min-w-0 break-words whitespace-pre-wrap"><Line text={guess[n]} /></motion.span> : (
                <>
                  <motion.span key={`${n} real`} initial={calm ? false : { x: -70, opacity: 0, rotate: -3 }} animate={{ x: 0, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} className="min-w-0 font-bold break-words whitespace-pre-wrap"><Line text={real} /></motion.span>
                  <span className="ml-auto flex shrink-0 items-center gap-2 pl-2 font-sans">
                    {!right && <s className="max-w-32 truncate font-mono text-xs text-muted" title={guess[n]}><span className="sr-only">You said </span><Line text={guess[n]!} /></s>}
                    {right ? <Tick className="size-6 text-pass" /> : <Cross className="size-6 text-fail" />}
                    <span className="sr-only">{right ? 'Right' : 'Not right'}</span>
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
      {!running && (
        <>
          <div role="group" aria-label="Lines to choose from" className="mt-5 flex flex-wrap gap-2">
            {choices.map((line) => <button key={line} className="btn max-w-full rounded-xl font-mono whitespace-pre-wrap" onClick={() => !full && setGuess([...guess, line])}><Line text={line} /></button>)}
          </div>
          <p className="mt-3 text-sm text-muted">Tap the lines in the order in which they appear. One can come more than once, and some never do.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button className="btn-primary px-6 py-3 text-base" disabled={!full} onClick={start}>Run it</button>
            {guess.length > 0 && <button className="btn px-5" onClick={() => setGuess(guess.slice(0, -1))}>Take one back</button>}
          </div>
        </>
      )}
      {silent && <p role="alert" className="mt-4 text-sm text-fail">The code did not start here. This is what it prints in Chrome.</p>}
      {running && (
        <div className={'script.js' in files ? '' : 'mt-6'}>
          {!('script.js' in files) && <h3 className="hand mb-2 text-2xl text-accent">The app, while it runs</h3>}
          <Play files={files} steps={lines.filter((line) => line !== ON && isGiven(line))} onLine={(line) => !ended && print([line])} className="sheet h-44 w-full overflow-hidden bg-white scheme-light" />
        </div>
      )}
    </div>
  )
}
