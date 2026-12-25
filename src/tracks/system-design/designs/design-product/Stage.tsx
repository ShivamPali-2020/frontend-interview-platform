import { mix, Phone, share, Words } from '@/design/stage'
import type { Props } from './simulate'

const [LEFT, RIGHT, TOP] = [326, 588, 58]

export default function Stage({ run: { bars, seen, photo, alive, end }, t, settings }: Props) {
  const x = (at: number) => mix(LEFT, RIGHT, Math.min(1, at / end))
  const rows = bars.toSorted((a, b) => a.from - b.from || a.to - b.to)
  const row = Math.min(44, 290 / rows.length)
  const bottom = TOP + rows.length * row
  const page = bars.find(({ name }) => name === 'Page')!
  const picture = bars.find(({ name }) => name === 'Photo')!
  const shown = picture ? share(t, picture.starts, picture.to) : 0
  // Somebody taps, again and again, until the button answers.
  const tap = ((t - seen) % 900) / 900
  const added = t > alive + 900 - ((alive - seen) % 900)
  return (
    <>
      <Phone x={16} y={12} w={182} h={344} name={t >= Math.max(photo, alive) ? 'ready' : t >= seen ? 'they can read' : 'they wait'}>
        {t < page.to && <rect x="0" y="0" width={166 * share(t, 0, page.to)} height="3" className="fill-accent" />}
        {t >= page.to && (
          <>
            <rect x="6" y="10" width="154" height="176" rx="10" className="fill-raised" />
            <clipPath id="arrived"><rect x="6" y="10" width="154" height={176 * shown} rx="10" /></clipPath>
            <g clipPath="url(#arrived)">
              <g data-note="blue"><rect x="6" y="10" width="154" height="176" className="fill-note" /></g>
              {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${20 + i * 30} 10c-14 60 16 110 0 176`} fill="none" className="stroke-pen" strokeWidth="1.5" opacity="0.25" />)}
              <g data-note="yellow"><path d="M118 10c-16 60 18 112 2 176h40V10Z" className="fill-note" /></g>
              {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx="141" cy={26 + i * 29} r="6.5" fill="none" className="stroke-pen" strokeWidth="2" opacity="0.6" />)}
            </g>
          </>
        )}
        {t >= seen ? (
          <>
            <Words x={8} y={210} size={16}>Banarasi sari, blue</Words>
            <Words x={8} y={234} size={20} className="title fill-ink">₹ 4,999</Words>
            <g opacity={t >= alive ? 1 : 0.4}>
              <rect x="6" y="256" width="154" height="40" rx="20" className={added ? 'fill-note' : 'fill-ink'} />
              <Words x={83} y={281} by="middle" size={15} className={added ? 'fill-pen' : 'fill-canvas'}>{added ? 'In your cart' : 'Add to cart'}</Words>
            </g>
            {!added && (
              <>
                <circle cx="118" cy="277" r={6 + tap * 20} fill="none" className="stroke-accent" strokeWidth="2.5" opacity={1 - tap} />
                {t < alive && <Words x={83} y={252} by="middle" size={18} hand className="fill-fail">tap, tap … nothing</Words>}
              </>
            )}
          </>
        ) : t >= page.to && [200, 222, 262].map((y, i) => <rect key={y} x="6" y={y} width={[120, 70, 154][i]} height={i === 2 ? 34 : 13} rx="7" className="fill-raised" />)}
      </Phone>

      <Words x={218} y={34} size={22} hand className="fill-muted">What travels, and when</Words>
      {rows.map(({ name, from, starts, to, kB }, i) => {
        const y = TOP + i * row
        const now = x(Math.min(t, to))
        return (
          <g key={name} opacity={t >= from ? 1 : 0.35}>
            <Words x={218} y={y + 14} size={14}>{name}</Words>
            {t > from && <path d={`M${x(from)} ${y + 9}H${Math.min(now, x(starts))}`} className="stroke-faint" strokeWidth="2.5" />}
            {t > starts && <rect x={x(starts)} y={y} width={Math.max(2, now - x(starts))} height="18" rx="5" className={`stroke-edge ${kB ? 'fill-note' : name === 'Connect' ? 'fill-raised' : 'fill-accent'}`} strokeWidth="1.2" />}
          </g>
        )
      })}
      <path d={`M${x(t)} 46V${bottom}`} className="stroke-accent" strokeWidth="1.5" />
      <path d={`M${x(2500)} 46V${bottom}`} className="stroke-fail" strokeWidth="1.5" strokeDasharray="4 5" />
      <Words x={x(2500)} y={bottom + 17} by="middle" size={18} hand className="fill-fail">2.5 s</Words>
      <Words x={218} y={378} size={18} hand className="fill-muted">{settings.how === 'prebuilt' ? 'The price can be an hour old.' : 'The price is right.'}</Words>
    </>
  )
}
