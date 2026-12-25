import { mix, Place, share, Words } from '@/design/stage'
import { busyAt, shownAt, writtenAt, type Props } from './simulate'

const TEXT = 'Your landlord may keep a part of the deposit, but only for real damage. A wall that looks used after five years is not damage. Ask for a list with a price for every point. In your contract, paragraph 7 says that the deposit comes back within one month. That month is over. Write a letter, name the paragraph, and set a date. Keep a copy. If nothing happens, the consumer office in your city helps you for free. '.split(' ').filter(Boolean)
const WIDTH = 34
/** The lines of a very long answer, and the number of words until the end of each. */
const LINES: { text: string; from: number }[] = []
for (let i = 0; i < 2000; i++) {
  const word = TEXT[i % TEXT.length]!
  const line = LINES.at(-1)
  if (line && line.text.length + word.length < WIDTH) line.text += ` ${word}`
  else LINES.push({ text: word, from: i })
}
const ROWS = 9
/** The last two seconds of the one thread. */
const [LEFT, RIGHT, SPAN] = [340, 586, 2]

export default function Stage({ run, t, settings }: Props) {
  const words = shownAt(run, t)
  const count = LINES.findLastIndex((line) => line.from < words) + 1
  const rows = LINES.slice(Math.max(0, count - ROWS), count)
  const written = writtenAt(run, t)
  const isWriting = t < run.written
  const stopped = t >= run.stopped
  const waste = written - writtenAt(run, Math.min(t, run.stopped))
  const x = (at: number) => mix(LEFT, RIGHT, share(at, t - SPAN, t))
  return (
    <>
      <rect x="14" y="14" width="300" height="352" rx="16" className="fill-panel stroke-edge" strokeWidth="2.5" />
      {[0, 1, 2].map((i) => <circle key={i} cx={32 + i * 14} cy="31" r="4" className="fill-line" />)}
      <rect x="96" y="48" width="206" height="28" rx="12" className="fill-note" />
      <Words x={199} y={67} by="middle" size={13.5} className="fill-pen">When do I get my deposit back?</Words>
      {rows.map(({ text, from }) => (
        <Words key={from} x={30} y={104 + rows.findIndex((row) => row.from === from) * 24} size={14.5}>{text.split(' ').slice(0, words - from).join(' ')}</Words>
      ))}
      {!words && [0, 1, 2].map((i) => <circle key={i} cx={36 + i * 14} cy="100" r="4" className="fill-faint" opacity={0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i))} />)}
      <rect x="226" y="326" width="74" height="28" rx="14" className={stopped || !isWriting ? 'fill-raised' : 'fill-ink'} />
      <Words x={263} y={345} by="middle" size={13.5} className={stopped || !isWriting ? 'fill-muted' : 'fill-canvas'}>{stopped ? 'Stopped' : isWriting ? 'Stop' : 'Done'}</Words>
      {settings.stream && busyAt(run, t) > 0.9 && <Words x={30} y={346} size={21} hand className="fill-fail">the page is frozen …</Words>}

      {/* One dot for every few words that are on their way. */}
      <path d="M320 100H424" className="stroke-edge" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" opacity="0.55" />
      {isWriting && Array.from({ length: Math.round(mix(2, 9, settings.speed / 200)) }, (_, i, all = Math.round(mix(2, 9, settings.speed / 200))) => {
        const way = (t * 0.9 + i / all) % 1
        return <circle key={i} cx={mix(424, 320, way)} cy="100" r="4.5" className={stopped ? 'fill-fail' : 'fill-note stroke-edge'} strokeWidth="1.2" />
      })}
      <Place x={430} y={40} w={156} h={118} name="The model" colour={isWriting ? 'fill-note' : 'fill-panel'}>
        <Words x={78} y={72} by="middle" size={34} className={`title ${isWriting ? 'fill-pen' : 'fill-ink'}`}>{written}</Words>
        <Words x={78} y={100} by="middle" size={18} hand className={isWriting ? 'fill-pen' : 'fill-muted'}>{isWriting ? 'words, and writing' : 'words, finished'}</Words>
      </Place>
      {waste > 0 && <Words x={508} y={184} by="middle" size={20} hand className="fill-fail">{waste} words for nobody</Words>}

      <Words x={LEFT} y={238} size={21} hand>What the page is doing</Words>
      <rect x={LEFT} y="250" width={RIGHT - LEFT} height="42" rx="8" className="fill-raised" />
      {run.tasks.filter(({ at, end }) => end > t - SPAN && at < t).map(({ at, end }) => (
        <rect key={at} x={x(at)} y="250" width={Math.max(1, x(Math.min(end, t)) - x(at))} height="42" className={end - at > 0.05 ? 'fill-fail' : 'fill-accent'} stroke="var(--color-raised)" strokeWidth="0.7" />
      ))}
      <Words x={LEFT} y={312} size={13} className="fill-muted">2 seconds ago</Words>
      <Words x={RIGHT} y={312} by="end" size={13} className="fill-muted">now</Words>
      {[['fill-accent', 'draws'], ['fill-fail', 'longer than 50 ms'], ['fill-raised', 'free']].map(([colour, name], i) => (
        <g key={name} transform={`translate(${[340, 400, 546][i]} 340)`}>
          <rect y="-9" width="10" height="10" rx="2" className={colour} />
          <Words x={15} y={0} size={12.5} className="fill-muted">{name}</Words>
        </g>
      ))}
    </>
  )
}
