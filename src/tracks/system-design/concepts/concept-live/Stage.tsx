import { Packet, Phone, Place, Road, share, Words } from '@/design/stage'
import { END, type Props } from './simulate'

/** Where the lines of the time stand. */
const [LEFT, RIGHT, SENT, SEEN] = [74, 414, 318, 376]
const [SERVER, PAGE] = [[158, 120], [432, 120]] as const
const FIT = 6

export default function Stage({ run: { news, polls, empty, writes, back, gone, lines }, t, settings: { way } }: Props) {
  const x = (at: number) => LEFT + ((RIGHT - LEFT) * at) / END
  const away = gone(t)
  const known = news.filter(({ at }) => at <= t)
  const shown = known.filter(({ seen, at }) => seen <= t || (seen === Infinity && at <= t && !away)).slice(-FIT)
  const open = way !== 'poll' && !away
  return (
    <>
      <Place x={14} y={34} w={144} h={204} name="Server">
        {known.slice(-FIT).map(({ id }, i) => (
          <g key={id} data-note="yellow">
            <rect x="16" y={38 + i * 26} width="112" height="21" rx="5" className="fill-note" />
            <Words x={26} y={53 + i * 26} size={12.5} className="fill-pen">news {id + 1}</Words>
          </g>
        ))}
      </Place>

      {open && way !== 'long' ? <path d={`M${SERVER[0]} ${SERVER[1]}H${PAGE[0]}`} className="stroke-accent" strokeWidth="4" strokeLinecap="round" opacity="0.7" /> : <Road from={SERVER} to={PAGE} broken={away} />}
      {away && (
        <>
          <path d="M252 152v-34a43 43 0 0 1 86 0v34z" className="fill-ink" />
          <Words x={295} y={176} by="middle" size={20} hand className="fill-fail">in a tunnel</Words>
        </>
      )}
      <Words x={295} y={92} by="middle" size={18} hand className="fill-muted">{away ? '' : way === 'poll' ? 'anything new?' : way === 'long' ? 'tell me when there is' : way === 'sse' ? 'one long answer' : 'both may speak'}</Words>
      {/* A trip is much quicker than one can see. So each of them takes half a second here. */}
      {polls.map((at) => <Packet key={at} from={PAGE} to={SERVER} way={share(t, at - 0.5, at)} text="?" colour="fill-raised" ink="fill-ink" />)}
      {way === 'poll' && polls.map((at, i) => {
        const fresh = news.filter((one) => one.at <= at && one.at > (polls[i - 1] ?? 0)).length
        return <Packet key={at} from={SERVER} to={PAGE} way={share(t, at, at + 0.6)} text={empty.includes(at) ? 'nothing' : `${fresh} new`} colour={empty.includes(at) ? 'fill-raised' : 'fill-note'} ink={empty.includes(at) ? 'fill-ink' : 'fill-pen'} />
      })}
      {way !== 'poll' && news.filter(({ at }) => !gone(at)).map(({ id, at }) => <Packet key={id} from={SERVER} to={PAGE} way={share(t, at, at + 0.7)} text={`${id + 1}`} />)}
      {way === 'long' && news.filter(({ at }) => !gone(at)).map(({ id, at }) => <Packet key={id} from={PAGE} to={SERVER} way={share(t, at + 0.8, at + 1.4)} text="?" colour="fill-raised" ink="fill-ink" />)}
      {way !== 'poll' && back > 0 && news.some(({ at, seen }) => gone(at) && seen < Infinity) && <Packet from={SERVER} to={PAGE} way={share(t, back + 0.2, back + 1)} text="what you missed" />}
      {writes.map((at) => <Packet key={at} from={[PAGE[0], 140]} to={[SERVER[0], 140]} way={share(t, at, at + 1)} text={way === 'socket' ? 'hello!' : 'POST hello!'} colour="fill-accent" ink="fill-panel" />)}
      <Words x={14} y={266} size={14} className="fill-muted">{lines ? `${lines.toLocaleString('en-US')} lines are open` : 'nobody stays on the line'}</Words>

      <Phone x={432} y={14} w={156} h={300} name={away ? 'no network' : 'the platform'}>
        <Words x={4} y={22} size={16} className="title fill-ink">What is new</Words>
        {shown.map(({ id, seen }, i) => (
          <g key={id} data-note={seen <= t ? 'yellow' : undefined}>
            <rect x="0" y={36 + i * 38} width="140" height="30" rx="7" className={seen <= t ? 'fill-note' : 'stroke-fail'} fill="none" strokeWidth="2" strokeDasharray={seen <= t ? undefined : '4 5'} />
            <Words x={12} y={56 + i * 38} size={13} className={seen <= t ? 'fill-pen' : 'fill-fail'}>{seen <= t ? `news ${id + 1}` : `${id + 1} never came`}</Words>
          </g>
        ))}
      </Phone>

      <Words x={14} y={SENT + 5} size={13} className="fill-muted">said</Words>
      <Words x={14} y={SEEN + 5} size={13} className="fill-muted">seen</Words>
      {[SENT, SEEN].map((y) => <path key={y} d={`M${LEFT} ${y}H${RIGHT}`} className="stroke-edge" strokeWidth="2" strokeLinecap="round" />)}
      {back > 20 && t > 20 && <rect x={x(20)} y={SENT - 8} width={x(Math.min(t, back)) - x(20)} height={SEEN - SENT + 16} className="fill-ink" opacity="0.1" />}
      {polls.filter((at) => at <= t).map((at) => <path key={at} d={`M${x(at)} ${SEEN + 3}v8`} className="stroke-edge" strokeWidth="2" opacity="0.6" />)}
      {known.map(({ id, at, seen }) => (
        <g key={id}>
          <path d={`M${x(at)} ${SENT}L${x(Math.min(t, seen))} ${seen <= t ? SEEN : (SENT + SEEN) / 2}`} className={seen === Infinity && !away ? 'stroke-fail' : 'stroke-accent'} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={x(at)} cy={SENT} r="4.5" className="fill-accent" />
          {seen <= t && <circle cx={x(seen)} cy={SEEN} r="4.5" className="fill-accent" />}
        </g>
      ))}
    </>
  )
}
