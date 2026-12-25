import { Packet, Phone, Place, Road, share, Words } from '@/design/stage'
import { latest, until } from '@/kinds/designs/simulation'
import { search, type Props } from './simulate'

const lane = (key: number) => 62 + (key % 5) * 25

export default function Stage({ run, t, settings }: Props) {
  const field = latest(run.keys, t)?.text ?? ''
  const list = latest(run.shown, t)
  const wrong = list && list.text !== field
  const kept = settings.keep ? [...new Set(run.requests.filter((r) => r.arrives <= t).map((r) => r.text))] : []
  return (
    <>
      <Phone x={24} y={12} w={196} h={344} name="you type">
        <rect x="6" y="12" width="168" height="34" rx="10" className="fill-raised stroke-edge" strokeWidth="1.5" />
        <Words x={16} y={34} size={16}>{field}</Words>
        {Math.floor(t / 450) % 2 === 0 && <path d={`M${18 + field.length * 8.5} 21v17`} className="stroke-accent" strokeWidth="2" />}
        {list && (
          <>
            <Words x={8} y={74} size={19} hand className={wrong ? 'fill-fail' : 'fill-accent'}>{list.kept ? 'kept ' : ''}for “{list.text}”{wrong && ' !'}</Words>
            {search(list.text).map((name, i) => (
              <g key={name}>
                <rect x="6" y={86 + i * 40} width="168" height="34" rx="9" className={wrong ? 'fill-raised' : 'fill-note'} />
                <Words x={16} y={108 + i * 40} size={14.5} className={wrong ? 'fill-ink' : 'fill-pen'}>{name}</Words>
              </g>
            ))}
          </>
        )}
      </Phone>

      <Road from={[228, 40]} to={[440, 40]} />
      <Words x={334} y={33} by="middle" size={18} hand className="fill-muted">questions and answers</Words>
      <Place x={446} y={42} w={134} h={138} name="Server">
        <Words x={67} y={76} by="middle" size={40} className="title fill-ink">{until(run.requests.map((r) => ({ at: r.sent })), t).length}</Words>
        <Words x={67} y={106} by="middle" size={18} hand className="fill-muted">requests</Words>
      </Place>
      {run.requests.map((r) => {
        const middle = (r.sent + r.arrives) / 2
        const y = lane(r.key)
        return (
          <g key={r.key}>
            <Packet from={[226, y]} to={[446, y]} way={share(t, r.sent, middle)} text={r.text} colour="fill-panel" ink="fill-ink" />
            <Packet from={[446, y]} to={[226, y]} way={share(t, middle, r.arrives)} text={r.text} colour={r.ignored ? 'fill-raised' : 'fill-note'} ink={r.ignored ? 'fill-muted' : 'fill-pen'} />
            {r.ignored && t > r.arrives && t < r.arrives + 700 && <Words x={240} y={y + 5} size={19} hand className="fill-fail">too late</Words>}
          </g>
        )
      })}

      <g opacity={settings.keep ? 1 : 0.45}>
        <rect x="246" y="222" width="334" height="134" rx="13" className="fill-panel stroke-edge" strokeWidth="2" strokeDasharray={settings.keep ? undefined : '6 7'} />
        <Words x={262} y={248} size={21} hand>{settings.keep ? 'Answers that were kept' : 'Nothing is kept'}</Words>
        {kept.map((text, i) => (
          <g key={text} transform={`translate(${260 + (i % 3) * 105} ${260 + Math.floor(i / 3) * 24})`}>
            <rect width="99" height="19" rx="5" className={list?.kept && list.text === text ? 'fill-note' : 'fill-raised'} />
            <Words x={50} y={14} by="middle" size={12.5} className={list?.kept && list.text === text ? 'fill-pen' : 'fill-ink'}>{text}</Words>
          </g>
        ))}
      </g>
    </>
  )
}
