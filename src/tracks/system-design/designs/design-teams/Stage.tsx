import { range } from '@/design/timing'
import { Words } from '@/design/stage'
import { copiesOfReact, FRAME, liveAt, PART, REACT, shareOf, WEEK, type Props } from './simulate'

const NAMES = ['Search', 'Offers', 'Cart', 'For you', 'Payment', 'Reviews', 'Login', 'Help', 'Delivery', 'Wishes', 'Banner', 'Orders']
const COLOURS = ['yellow', 'pink', 'blue', 'green', 'violet', 'orange', 'teal']
const colourOf = (team: number) => COLOURS[team % COLOURS.length]
const [LEFT, HOUR, TOP, ROW] = [30, 13.9, 262, 11]

export default function Stage({ run, t, settings }: Props) {
  const { releases, teams, first, walls } = run
  const broken = releases.filter((release) => release.isBroken && shareOf(release, first, t))
  const isGone = broken.length > 0 && !walls
  const hurt = Math.max(0, ...broken.map((release) => shareOf(release, first, t)))
  const fresh = Math.max(0, ...releases.map((release) => (t < release.full ? shareOf(release, first, t) : 0)))
  const isAgreeing = releases.some(({ asked, start }) => t >= asked && t < start)
  const x = (hour: number) => LEFT + hour * HOUR
  const news = isGone
    ? 'one mistake, and no page'
    : broken.length ? `without ${NAMES[broken[0]!.teams[0]!]}, the rest works`
    : isAgreeing ? (teams === 1 ? 'one team tests' : `${teams} teams have to agree`)
    : fresh && first < 1 ? `${Math.round(fresh * 100)} of 100 have something new` : 'everything is calm'
  return (
    <>
      <Words x={109} y={24} by="middle" size={20} hand>the page</Words>
      <rect x="14" y="34" width="190" height="182" rx="12" className={isGone ? 'fill-panel stroke-fail' : 'fill-panel stroke-edge'} strokeWidth="2.5" />
      <path d="M14 54H204" className={isGone ? 'stroke-fail' : 'stroke-edge'} strokeWidth="2" />
      {[26, 38, 50].map((cx) => <circle key={cx} cx={cx} cy="44" r="3.5" className="fill-muted" />)}
      {!isGone && range(teams).map((team) => {
        const isMissing = broken.some((release) => release.teams.includes(team))
        const [left, top] = [22 + (team % 3) * 59, 62 + Math.floor(team / 3) * 37]
        return (
          <g key={team} data-note={colourOf(team)}>
            <rect x={left} y={top} width="55" height="32" rx="6" className={isMissing ? 'fill-canvas stroke-fail' : 'fill-note stroke-edge'} strokeWidth="1.5" strokeDasharray={isMissing ? '4 4' : undefined} />
            <Words x={left + 27.5} y={top + 20.5} by="middle" size={12} className={isMissing ? 'fill-fail' : 'fill-pen'}>{isMissing ? '✕' : NAMES[team]}</Words>
          </g>
        )
      })}
      {isGone && (
        <g>
          <circle cx="109" cy="118" r="22" fill="none" className="stroke-fail" strokeWidth="3" />
          <path d="M100 113v2M118 113v2M99 129q10 -9 20 0" fill="none" className="stroke-fail" strokeWidth="3.5" strokeLinecap="round" />
          <Words x={109} y={166} by="middle" size={14} className="fill-fail">Something went wrong</Words>
        </g>
      )}

      <Words x={293} y={24} by="middle" size={20} hand>100 of the visitors</Words>
      {range(100).map((i) => {
        const [isHurt, isFirst] = [i < Math.round(hurt * 100), i < Math.round(fresh * 100)]
        return <circle key={i} cx={225 + (i % 10) * 15.2} cy={44 + Math.floor(i / 10) * 18} r={isHurt || isFirst ? 6.5 : 5} className={isHurt ? (walls ? 'fill-canvas stroke-fail' : 'fill-fail') : isFirst ? 'fill-accent' : 'fill-raised stroke-edge'} strokeWidth={isHurt ? 2 : 1} />
      })}

      <Words x={392} y={66} size={46} className="title fill-ink">{liveAt(run, t)}</Words>
      <Words x={392} y={90} size={20} hand className="fill-muted">changes are with everybody</Words>
      <Words x={392} y={136} size={17} className={run.weight > 300 ? 'fill-fail' : 'fill-ink'}>{`${run.weight.toLocaleString('en')} kB at the start`}</Words>
      <rect x="392" y="146" width={FRAME * 0.185} height="20" className="fill-muted" />
      {range(teams).map((team) => <g key={team} data-note={colourOf(team)}><rect x={392 + (FRAME + team * PART) * 0.185} y="146" width={PART * 0.185} height="20" className="fill-note" /></g>)}
      {range(copiesOfReact(settings)).map((i) => <rect key={i} x={392 + (FRAME + teams * PART + i * REACT) * 0.185} y="146" width={REACT * 0.185 - 1.5} height="20" rx="2" className={i ? 'fill-fail' : 'fill-accent'} />)}
      <Words x={392} y={186} size={18} hand className="fill-muted">{copiesOfReact(settings) === 1 ? 'one copy of React' : `${copiesOfReact(settings)} copies of React`}</Words>
      <Words x={392} y={214} size={21} hand className={broken.length ? 'fill-fail' : 'fill-ink'}>{news}</Words>

      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
        <g key={day}>
          <path d={`M${x(i * 8)} ${TOP - 8}V${TOP + 12 * ROW}`} className="stroke-line" strokeWidth="1.5" />
          <Words x={x(i * 8) + 6} y={TOP - 12} size={18} hand className="fill-muted">{day}</Words>
        </g>
      ))}
      {range(teams).map((team) => <g key={team} data-note={colourOf(team)}><circle cx="20" cy={TOP + team * ROW + 4.5} r="4" className="fill-note stroke-edge" strokeWidth="1" /></g>)}
      {/* While all of them agree, nobody can bring anything. */}
      {releases.filter(({ asked, start }) => asked < start && asked < t).map(({ asked, start }) => (
        <rect key={asked} x={x(asked)} y={TOP - 2} width={x(Math.min(start, t)) - x(asked)} height={teams * ROW + 2} rx="3" className="fill-raised stroke-line" strokeWidth="1" />
      ))}
      {releases.filter(({ start }) => start < t).flatMap(({ teams: who, start, full, out, isBroken }) => who.map((team) => {
        const [from, y] = [x(start), TOP + team * ROW]
        // The first step is pale. Then comes the moment when everybody has it, or when it is withdrawn.
        const end = x(Math.min(t, isBroken ? out : full))
        return (
          <g key={`${start}-${team}`} data-note={colourOf(team)}>
            <rect x={from} y={y} width={Math.max(2, end - from)} height={ROW - 2} rx="2" className={isBroken ? 'fill-fail' : 'fill-note'} opacity={isBroken ? 1 : 0.55} />
            {!isBroken && t >= full && full < WEEK && <rect x={end} y={y} width="9" height={ROW - 2} rx="2" className="fill-note stroke-edge" strokeWidth="1" />}
            {isBroken && t >= out && <path d={`M${end + 3} ${y + 1.5}l6 6m0 -6l-6 6`} className="stroke-fail" strokeWidth="2" />}
          </g>
        )
      }))}
      <path d={`M${x(t)} ${TOP - 8}V${TOP + 12 * ROW}`} className="stroke-accent" strokeWidth="2.5" strokeLinecap="round" />
    </>
  )
}
