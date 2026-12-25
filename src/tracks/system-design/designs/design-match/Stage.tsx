import { useId } from 'react'
import { range } from '@/design/timing'
import { mix, Packet, Phone, Road, share, Words } from '@/design/stage'
import { BALLS, behindAt, loadedAt, pieceAt, seenAt, SHARP, SIZES, speedAt, stands, stoodAt, TUNNEL, type Props } from './simulate'

/** What happens after each ball. One second and a half after it was thrown, everybody knows. */
const RESULTS = [
  { shout: '', score: '10 from 2 balls' },
  { shout: 'FOUR!', score: '6 from the last ball' },
  { shout: 'SIX!', score: 'Pune win!' },
]
const KNOWN = 1.5
const resultAt = (second: number) => RESULTS[BALLS.findLastIndex((at) => second >= at + KNOWN)]
const scoreAt = (second: number) => resultAt(second)?.score ?? 'Pune need 10 from 3'
/** How blurred each size looks. */
const BLUR = [3.4, 2.3, 1.5, 0.8, 0, 0]
const [LEFT, WIDE, FLOOR, HIGH] = [14, 572, 378, 104]

export default function Stage({ run, t, settings }: Props) {
  const blur = useId()
  const seen = seenAt(run, t)
  const piece = pieceAt(run, t)
  const isStanding = stands(run, t)
  const loading = run.pieces.find(({ at, done }) => t > at && t < done)
  const score = settings.score === 'now' ? scoreAt(t) : scoreAt(seen)
  const isTold = score !== scoreAt(seen)
  const x = (at: number) => LEFT + (at / run.end) * WIDE
  const y = (speed: number) => FLOOR - (Math.min(speed, 13) / 13) * HIGH
  const size = (i: number) => (SIZES[i]!.lines >= SHARP ? 'fill-accent' : 'fill-note')
  return (
    <>
      <filter id={blur}><feGaussianBlur stdDeviation={BLUR[piece?.size ?? 0]} /></filter>
      <Words x={127} y={24} by="middle" size={21} hand>in the stadium</Words>
      <svg x="14" y="34" width="226" height="130" viewBox="0 0 240 130" preserveAspectRatio="xMidYMid slice"><Ground second={t} /></svg>
      <rect x="14" y="34" width="226" height="130" rx="4" fill="none" className="stroke-edge" strokeWidth="2.5" />
      <Words x={127} y={188} by="middle" size={16}>{scoreAt(t)}</Words>

      <Road from={[240, 62]} to={[330, 62]} />
      <Road from={[240, 122]} to={[330, 122]} broken={t > TUNNEL[0] && t < TUNNEL[1]} />
      {BALLS.map((at) => <Packet key={at} from={[240, 62]} to={[330, 62]} way={share(t, at + KNOWN, at + KNOWN + 1)} text="score" />)}
      {loading && <Packet from={[240, 122]} to={[330, 122]} way={share(t, loading.at, loading.done)} text={`${SIZES[loading.size]!.lines}`} colour={size(loading.size)} ink={SIZES[loading.size]!.lines >= SHARP ? 'fill-canvas' : 'fill-pen'} />}

      <Phone x={330} y={12} w={256} h={160} dark={t > TUNNEL[0] && t < TUNNEL[1]}>
        <g filter={piece && BLUR[piece.size] ? `url(#${blur})` : undefined}>{piece && <Ground second={seen} />}</g>
        <rect x="6" y="6" width={score.length * 7.4 + 18} height="22" rx="6" className={isTold ? 'fill-fail' : 'fill-ink'} />
        <Words x={15} y={21.5} size={13} className="fill-canvas">{score}</Words>
        {isStanding && (
          <g>
            <rect width="240" height="130" className="fill-ink" opacity="0.45" />
            <circle cx="120" cy="70" r="17" fill="none" className="stroke-canvas" strokeWidth="5" strokeDasharray="70 40" transform={`rotate(${t * 300} 120 70)`} />
          </g>
        )}
      </Phone>
      <Words x={458} y={196} by="middle" size={22} hand className={isStanding && t > 0.5 ? 'fill-fail' : isTold ? 'fill-fail' : 'fill-ink'}>
        {isStanding && t > 0.5 ? 'the picture stands still' : isTold ? 'the score has said it already' : `${behindAt(run, t).toFixed(1)} s behind the stadium`}
      </Words>

      {/* What is loaded and not played yet. */}
      <Words x={14} y={224} size={18} hand className="fill-muted">{`${Math.max(0, loadedAt(run, t) - seen).toFixed(0)} s are ready`}</Words>
      {run.pieces.filter(({ from, done }) => done <= t && from + run.length > seen).map(({ from, size: i }) => {
        const start = Math.max(from, seen) - seen
        return <rect key={from} x={124 + start * 11} y="210" width={Math.max(0, (from + run.length - seen - start) * 11 - 3)} height="17" rx="4" className={`stroke-edge ${size(i)}`} strokeWidth="1.5" opacity={SIZES[i]!.lines >= SHARP ? 1 : 0.35 + i * 0.16} />
      })}

      <path d={`M${LEFT} ${FLOOR}${range(121).map((i) => `L${(LEFT + (i / 120) * WIDE).toFixed(1)} ${y(speedAt(settings.line, (i / 120) * run.end)).toFixed(1)}`).join('')}V${FLOOR}Z`} className="fill-raised stroke-line" strokeWidth="1.5" />
      {run.halts.filter(({ at }) => at > 0 && at < t).map(({ at, until }) => <rect key={at} x={x(at)} y={FLOOR - HIGH} width={x(Math.min(until, t)) - x(at)} height={HIGH} className="fill-fail" opacity="0.2" />)}
      {run.pieces.filter(({ at }) => at < t).map(({ from, at, done, size: i }) => {
        const top = Math.min(FLOOR - 5, y(SIZES[i]!.rate))
        return <rect key={from} x={x(at) + 0.75} y={top} width={Math.max(3, x(Math.min(done, t)) - x(at) - 1.5)} height={FLOOR - top} rx="2" className={`stroke-edge ${size(i)}`} strokeWidth="1" />
      })}
      <path d={`M${x(t)} ${FLOOR - HIGH - 6}V${FLOOR + 4}`} className="stroke-accent" strokeWidth="2.5" strokeLinecap="round" />
      <Words x={LEFT} y={FLOOR - HIGH - 10} size={18} hand className="fill-muted">the line, and what the player asks for</Words>
      <Words x={x((TUNNEL[0] + TUNNEL[1]) / 2)} y={FLOOR - HIGH + 14} by="middle" size={18} hand className="fill-muted">tunnel</Words>
      <Words x={LEFT + WIDE} y={FLOOR - HIGH - 10} by="end" size={18} hand className={stoodAt(run, t) ? 'fill-fail' : 'fill-muted'}>{stoodAt(run, t) ? `${stoodAt(run, t).toFixed(1)} s without a picture` : ''}</Words>
    </>
  )
}

/** The ground at one second of the match, on 240 by 130. */
function Ground({ second }: { second: number }) {
  const last = BALLS.findLastIndex((at) => second >= at)
  const since = second - (BALLS[last] ?? -Infinity)
  const next = (BALLS[last + 1] ?? Infinity) - second
  const [way, flight] = [share(since, 0, 0.8), share(since, 0.8, 3.2)]
  // From the hand of the bowler to the bat, and from there to where it ends.
  const [endX, endY, height] = [[96, 118, 4], [236, 66, 6], [196, 8, 46]][last] ?? [0, 0, 0]
  const ball = flight ? [mix(112, endX!, flight), mix(100, endY!, flight) - Math.sin(flight * Math.PI) * height!] : [mix(124, 112, way), mix(50, 100, way)]
  const run = next < 3 ? 3 - next : 0
  const shout = since > KNOWN && since < 6 ? RESULTS[last]?.shout : ''
  return (
    <>
      <g data-note="blue"><rect width="240" height="40" className="fill-note" opacity="0.5" /></g>
      {range(48).map((i) => (
        <g key={i} data-note={['pink', 'yellow', 'violet', 'orange'][(i * 7) % 4]}>
          <circle cx={i * 10.3 % 243} cy={9 + Math.floor(i / 24) * 14 + (i % 3) * 2 - (shout ? Math.abs(Math.sin(second * 5 + i)) * 7 : 0)} r="4.2" className="fill-note" />
        </g>
      ))}
      <g data-note="green"><rect y="36" width="240" height="94" className="fill-note" /></g>
      <path d="M0 40Q120 32 240 40" fill="none" className="stroke-canvas" strokeWidth="2.5" />
      <g data-note="yellow"><path d="M112 46H132L150 130H88Z" className="fill-note" /></g>
      {/* The bowler runs, and then throws. */}
      <Player x={126} y={mix(38, 44, share(run, 0, 3))} tall={15} lean={run ? Math.sin(second * 9) * 10 : 0} />
      <path d="M116 100V120M121 100V120M126 100V120" className="stroke-pen" strokeWidth="2" />
      <Player x={100} y={92} tall={30} lean={0} />
      <path d="M106 101L112 119" className="stroke-pen" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${since > 0.6 && since < 2.4 ? -100 * share(since, 0.6, 0.95) : 0} 106 101)`} />
      {since < 3.2 && <circle cx={ball[0]} cy={ball[1]} r={flight ? 4 : mix(2, 4, way)} className="fill-fail stroke-canvas" strokeWidth="1" />}
      {shout && (
        <g transform="rotate(-6 170 78)">
          <rect x="128" y="58" width="86" height="36" rx="6" className="fill-ink" />
          <Words x={171} y={86} by="middle" size={29} hand className="fill-canvas">{shout}</Words>
        </g>
      )}
    </>
  )
}

const Player = ({ x, y, tall, lean }: { x: number; y: number; tall: number; lean: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean})`}>
    <circle cy={-tall * 0.2} r={tall * 0.18} className="fill-pen" />
    <rect x={-tall * 0.16} width={tall * 0.32} height={tall * 0.55} rx={tall * 0.12} className="fill-pen" />
    <path d={`M${-tall * 0.08} ${tall * 0.5}V${tall * 0.9}M${tall * 0.08} ${tall * 0.5}V${tall * 0.9}`} className="stroke-pen" strokeWidth={tall * 0.12} />
  </g>
)
