import { mix, share, Words } from '@/design/stage'
import { range } from '@/design/timing'
import { differentTexts, goneAt, lookOf, PEOPLE, type Letter, type Props } from './simulate'

const DESKS = [[14, 14], [336, 14], [14, 192], [336, 192]] as const
const [WIDE, HIGH, CELL, PER_LINE] = [250, 148, 11, 21]

export default function Stage({ run, t, settings }: Props) {
  const isQuiet = t >= run.quiet
  const texts = differentTexts(run, t)
  const travelling = run.sent.filter(({ at }) => at <= t && t < at + run.delay && run.people > 1)
  const onTheirWay = travelling.length * (run.people - 1)
  const middle = (who: number) => [DESKS[who]![0] + WIDE / 2, DESKS[who]![1] + HIGH / 2] as const
  return (
    <>
      {travelling.flatMap(({ at, from }) => range(run.people).filter((to) => to !== from).map((to) => {
        const way = share(t, at, at + run.delay)
        const [[ax, ay], [bx, by]] = [middle(from), middle(to)]
        return <circle key={`${from}-${at}-${to}`} data-note={PEOPLE[from]!.colour} cx={mix(ax, bx, way)} cy={mix(ay, by, way)} r="5" className="fill-note stroke-edge" strokeWidth="1.2" />
      }))}
      {PEOPLE.map(({ name, colour }, who) => {
        const [x, y] = DESKS[who]!
        if (who >= run.people) {
          return (
            <g key={name} transform={`translate(${x} ${y})`} opacity="0.5">
              <rect width={WIDE} height={HIGH} rx="13" fill="none" className="stroke-edge" strokeWidth="2" strokeDasharray="5 8" />
              <Words x={WIDE / 2} y={HIGH / 2 + 6} by="middle" size={20} hand className="fill-muted">an empty desk</Words>
            </g>
          )
        }
        const { letters, cursor } = lookOf(run, who, t)
        return (
          <g key={name} transform={`translate(${x} ${y})`}>
            <rect width={WIDE} height={HIGH} rx="13" className="fill-panel stroke-edge" strokeWidth="2.5" />
            <g data-note={colour}>
              <rect x="12" y="12" width={name.length * 8.5 + 20} height="24" rx="12" className="fill-note stroke-edge" strokeWidth="1.5" />
              <Words x={12 + (name.length * 8.5 + 20) / 2} y={29} by="middle" size={14} className="fill-pen">{name}</Words>
            </g>
            <Headline letters={letters} cursor={cursor} isWriting={t < run.lastKey + 0.4} t={t} />
          </g>
        )
      })}
      <Words x={300} y={376} by="middle" size={24} hand className={!isQuiet ? 'fill-muted' : texts > 1 || goneAt(run, t) ? 'fill-fail' : 'fill-pass'}>
        {!isQuiet
          ? onTheirWay ? `${onTheirWay} ${onTheirWay === 1 ? 'message is on its' : 'messages are on their'} way` : settings.people > 1 ? 'one headline for all of them' : 'nobody disturbs Meera'
          : texts > 1 ? `${texts} different headlines, and nobody knows it` : goneAt(run, t) ? 'the same everywhere, and something is missing' : settings.people > 1 ? 'everybody sees the same' : 'alone, everything is easy'}
      </Words>
    </>
  )
}

/** Where every letter stands, and then the place after the last one. A word stays together. */
function placesOf(letters: Letter[]) {
  let [column, line] = [0, 0]
  const place = () => [10 + column * CELL, 70 + line * 28] as const
  const places = letters.map(({ char }, i) => {
    const end = letters.findIndex((letter, j) => j > i && letter.char === ' ')
    const length = (end < 0 ? letters.length : end) - i
    const isStart = char !== ' ' && letters[i - 1]?.char === ' '
    if (column === PER_LINE || (isStart && column + length > PER_LINE)) [column, line] = [0, line + 1]
    const at = place()
    column++
    return at
  })
  return [...places, place()]
}

/** Letters stand in cells, so that everybody can see where something is missing. */
function Headline({ letters, cursor, isWriting, t }: { letters: Letter[]; cursor: number; isWriting: boolean; t: number }) {
  const seen = letters.filter(({ removed }) => !removed)
  const places = placesOf(seen)
  const [left, top] = places[letters.slice(0, cursor).filter(({ removed }) => !removed).length]!
  return (
    <>
      {seen.map(({ char, by, n }, i) => {
        const [x, y] = places[i]!
        return (
          <g key={`${by}-${n}-${i}`} data-note={by >= 0 ? PEOPLE[by]!.colour : undefined}>
            {by >= 0 && <rect x={x} y={y - 16} width={CELL} height="22" className="fill-note" />}
            <text x={x + CELL / 2} y={y} textAnchor="middle" fontSize="17" className={`font-semibold ${by >= 0 ? 'fill-pen' : 'fill-ink'}`}>{char}</text>
          </g>
        )
      })}
      {isWriting && t % 0.8 < 0.55 && <path d={`M${left} ${top - 18}V${top + 7}`} className="stroke-accent" strokeWidth="2.5" />}
    </>
  )
}
