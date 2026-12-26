import { Words } from '@/design/stage'
import { drawnBy, ROWS, stepAt, TREE, type Node, type Props } from './simulate'

/** Where each component stands. The rows are a crowd of dots. */
const AT: Record<Exclude<Node, 'Rows'>, [x: number, y: number]> = {
  Page: [300, 92], Header: [122, 160], Main: [342, 160], Footer: [524, 160], Cart: [66, 228], Menu: [168, 228], Filter: [286, 228], List: [414, 228],
}
const [WIDE, TALL] = [92, 36]
const LINES = (Object.keys(AT) as (keyof typeof AT)[]).flatMap((from) => TREE[from].below.map((to) => [AT[from], to === 'Rows' ? [414, 288] : AT[to]] as const))

function Value({ x, y, text, colour }: { x: number; y: number; text: string; colour: string }) {
  const w = text.length * 7.2 + 16
  return (
    <g data-note={colour} transform={`translate(${x} ${y}) rotate(-3)`}>
      <rect width={w} height="21" rx="4" className="fill-note stroke-edge" strokeWidth="1.2" />
      <Words x={w / 2} y={15} by="middle" size={12.5} className="fill-pen">{text}</Words>
    </g>
  )
}

export default function Stage({ run, t, settings: { word, menu, cart, products } }: Props) {
  const step = stepAt(run, t)
  const fresh = !!step && t - step.at < 1.6
  const lit = (node: Node) => fresh && step.draws.includes(node)
  const typed = run.steps.filter(({ at, name }) => at <= t && name.startsWith('types')).length
  const lost = t >= 14 && word !== 'url'
  const text = lost ? '' : 'sho'.slice(0, typed)
  const [px, py] = [AT.Page[0] + WIDE / 2 + 8, AT.Page[1] - 11]
  // What lives at the top hangs next to the page.
  const top = [
    word === 'page' && { text: `“${text}”`, colour: 'yellow', dx: 0, dy: -13 },
    cart === 'page' && { text: 'cart', colour: 'pink', dx: 62, dy: -13 },
    menu === 'page' && { text: 'menu open', colour: 'blue', dx: 0, dy: 12 },
    products === 'page' && { text: '200 products', colour: 'green', dx: 88, dy: 12 },
  ].filter((it) => it !== false)
  return (
    <>
      <rect x="60" y="12" width="480" height="32" rx="16" className="fill-panel stroke-edge" strokeWidth="2" />
      <Words x={80} y={33} size={14} className="fill-muted">shop.example/products</Words>
      {word === 'url' && <Value x={242} y={18} text={`?word=${text}`} colour="yellow" />}

      {LINES.map(([[ax, ay], [bx, by]], i) => <path key={i} d={`M${ax} ${ay! + TALL / 2}C${ax} ${ay! + 34} ${bx} ${by! - 34} ${bx} ${by! - TALL / 2}`} fill="none" className="stroke-edge" strokeWidth="1.5" opacity="0.5" />)}
      {(Object.entries(AT) as [Exclude<Node, 'Rows'>, [number, number]][]).map(([name, [x, y]]) => (
        <g key={name}>
          <rect x={x - WIDE / 2} y={y - TALL / 2} width={WIDE} height={TALL} rx="10" className={`stroke-edge ${lit(name) ? 'fill-accent' : 'fill-panel'}`} strokeWidth="2" />
          <Words x={x} y={y + 5} by="middle" size={14} className={lit(name) ? 'fill-panel' : 'fill-ink'}>{name}</Words>
        </g>
      ))}
      {Array.from({ length: ROWS }, (_, i) => <rect key={i} x={290 + (i % 25) * 10} y={278 + Math.floor(i / 25) * 8} width="7.4" height="5" rx="1.5" className={lit('Rows') ? 'fill-accent' : 'fill-ink'} opacity={lit('Rows') ? 1 : 0.22} />)}

      {top.map(({ text, colour, dx, dy }) => <Value key={colour} x={px + dx} y={py + dy} text={text} colour={colour} />)}
      {word === 'near' && <Value x={AT.Main[0] + 50} y={AT.Main[1] - 14} text={`“${text}”`} colour="yellow" />}
      {menu === 'near' && <Value x={AT.Menu[0] - 26} y={AT.Menu[1] + 20} text="open" colour="blue" />}
      {cart === 'store' && (
        <>
          <path d="M66 246v42" className="stroke-edge" strokeWidth="1.5" strokeDasharray="3 5" />
          <rect x="20" y="288" width="92" height="50" rx="10" className="fill-raised stroke-edge" strokeWidth="2" />
          <Words x={66} y={306} by="middle" size={13}>Store</Words>
          <Value x={42} y={312} text="cart" colour="pink" />
        </>
      )}
      {products === 'server' && (
        <>
          <path d="M460 228h34" className="stroke-edge" strokeWidth="1.5" strokeDasharray="3 5" />
          <rect x="494" y="200" width="98" height="56" rx="10" className="fill-raised stroke-edge" strokeWidth="2" />
          <Words x={543} y={218} by="middle" size={13}>Cache</Words>
          <Value x={500} y={225} text="products" colour="green" />
        </>
      )}

      {step && (
        <>
          <Words x={20} y={370} size={24} hand>{step.name}</Words>
          {step.draws.length > 0 && <Words x={20} y={391} size={13} className={drawnBy(step) > 206 ? 'fill-fail' : 'fill-muted'}>{drawnBy(step)} drawn again</Words>}
          {(step.wrong ?? step.fine) && t >= step.at + 0.8 && <Words x={580} y={376} by="end" size={24} hand className={step.wrong ? 'fill-fail' : 'fill-pass'}>{step.wrong ?? step.fine}</Words>}
        </>
      )}
    </>
  )
}
