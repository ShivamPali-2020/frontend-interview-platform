import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { Arrow, Note, tiltOf } from '@/design/board'
import { useAccount } from '@/lib/account'
import { api, type Thanks } from '@/lib/api'
import { Lifter } from './Lifter'
import { isFull, PLATES, sumOf, SUPPORT, upiLink, type Plate } from './support'
import { Write } from './Write'

const rupees = (sum: number) => `₹${sum.toLocaleString('en-IN')}`

/** Where people help the site: with money, or with something that costs nothing. In a gym, somebody who helps with a lift is a spotter. */
export default function Support() {
  const { hash } = useLocation()
  const { messages } = useAccount()
  const [plates, setPlates] = useState<Plate[]>([])
  const [lifted, setLifted] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  // The cup in the bar at the top brings its plate along.
  const [params] = useSearchParams()
  const brought = PLATES.find(({ name }) => name === params.get('plate'))
  useEffect(() => {
    if (brought) change([brought])
  }, [brought])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, messages])
  const sum = sumOf(plates)
  function change(next: Plate[]) {
    setPlates(next)
    setLifted(false)
  }
  function lift() {
    setLifted(true)
    // On a phone, the bar is above the button.
    stage.current!.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <h1 className="title text-6xl leading-none sm:text-8xl">Spot me?</h1>
      <p className="mt-5 max-w-xl text-lg text-pretty text-muted">Engineering Gym is free for everybody, without ads. In a gym, a spotter helps you with the lift that is too heavy alone. If this place helped you, be mine: put something on the bar.</p>

      <section aria-label="Support with UPI" className="mt-9 grid grid-cols-1 items-stretch gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div ref={stage} data-note="blue" className="relative flex flex-col justify-end overflow-hidden rounded-3xl bg-note px-2 pt-26 text-pen sm:px-6">
          <p className="absolute inset-x-0 top-5 text-center" aria-live="polite">
            <strong className="block text-5xl leading-none font-extrabold tracking-tight">{rupees(sum)}</strong>
            <span className="hand mt-1 block text-2xl">{lifted ? 'We have got it. Thank you!' : sum ? plates.length === 1 ? 'One plate is a start' : 'Now help me lift it' : 'An empty bar'}</span>
          </p>
          <Lifter plates={plates} lifted={lifted} onTake={(plate) => change(plates.filter((_, i) => i !== plates.lastIndexOf(plate)))} />
        </div>
        {lifted ? <Pay sum={sum} onBack={() => setLifted(false)} /> : <Rack plates={plates} onPut={(plate) => change([...plates, plate])} onClear={() => change([])} onLift={lift} />}
      </section>

      <section className="mt-16">
        <h2 className="title text-4xl">Costs nothing, helps as much</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <li><Share /></li>
          <li><Way colour="violet" title="Give it a star" text="The code is open. A star helps other people find it." to={SUPPORT.github} go="Open GitHub" /></li>
          {messages && <li><Way colour="pink" title="Find a mistake" text="A wrong word, a check that is unfair, a button that does nothing." to="/support?kind=mistake#write" go="Tell us" /></li>}
          {messages && <li><Way colour="orange" title="Say thank you" text="Did you get the job? Your note can hang on the wall below." to="/support?kind=thanks#write" go="Write a note" /></li>}
        </ul>
      </section>

      {messages ? <Write /> : (
        <p className="mt-14 text-muted">You want to say something? Write to <a href="https://www.linkedin.com/in/shivam-pali/" target="_blank" rel="noreferrer" className="font-semibold underline hover:text-accent">Shivam Pali</a> on LinkedIn.</p>
      )}
      <Wall />
    </div>
  )
}

/** The plates to choose from. */
const Rack = ({ plates, onPut, onClear, onLift }: { plates: Plate[]; onPut: (plate: Plate) => void; onClear: () => void; onLift: () => void }) => (
  <div className="flex flex-col">
    <h2 className="hand text-2xl leading-none text-accent">Take a plate</h2>
    <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
      {PLATES.map((plate) => {
        const count = plates.filter((other) => other === plate).length
        return (
          <li key={plate.name} className="max-lg:last:col-span-2">
            <button disabled={isFull(plates)} onClick={() => onPut(plate)} className="group sheet flex w-full items-center gap-3 rounded-2xl! px-3 py-2 text-left leading-tight transition-transform enabled:hover:-translate-x-1.5 disabled:opacity-45">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center">
                <i className="block rounded-[6px] border-[1.5px] border-pen transition-transform duration-300 ease-spring group-hover:-rotate-12" style={{ background: plate.colour, width: 13, height: 16 + 5 * Math.log2(plate.rupees / 10) }} />
              </span>
              <span className="mr-auto lg:flex lg:grow lg:justify-between"><b className="block">{plate.name}</b> <span className="tabular-nums">{rupees(plate.rupees)}</span></span>
              <span className="hand w-7 text-right text-xl text-accent">{count > 0 && `${count}×`}</span>
            </button>
          </li>
        )
      })}
    </ul>
    <p className="mt-3 min-h-6 text-sm text-muted">{isFull(plates) ? 'The bar is full. You are very kind!' : plates.length ? <>Click a plate on the bar to take it off, or <button className="font-semibold underline hover:text-accent" onClick={onClear}>empty the bar</button>.</> : 'One is enough, and none is fine, too.'}</p>
    <button className="btn-primary mt-auto w-full py-3 text-base" onClick={onLift}>{plates.length ? `Help me lift ${rupees(sumOf(plates))}` : 'I know my own amount'}</button>
  </div>
)

/** The code to scan. Our site is not part of the payment, and never hears of it. */
function Pay({ sum, onBack }: { sum: number; onBack: () => void }) {
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => void import('uqr').then(({ renderSVG }) => setCode(renderSVG(upiLink(sum), { border: 2 }))), [sum])
  return (
    <div data-note="yellow" className="note stick items-center text-center" style={{ '--tilt': '1deg' } as React.CSSProperties}>
      <h2 className="title text-2xl">{sum ? `Lift ${rupees(sum)} with UPI` : 'Lift it with UPI'}</h2>
      <div role="img" aria-label={`UPI code to scan${sum ? ` for ${rupees(sum)}` : ''}`} className="mt-3 aspect-square w-52 bg-white p-1" dangerouslySetInnerHTML={{ __html: code }} />
      <p className="mt-2 text-sm">Scan it with any UPI app. It shows <b>{SUPPORT.name}</b>{!sum && ', and asks for the amount'}.</p>
      <a href={upiLink(sum)} className="btn-primary mt-3 py-2 text-base pointer-fine:hidden">Open my UPI app</a>
      <button className="btn mt-3" onClick={() => void navigator.clipboard.writeText(SUPPORT.upi).then(() => setCopied(true))}>{copied ? 'Copied' : SUPPORT.upi}</button>
      <p className="mt-2 text-sm text-muted">If your app does not take the code or the link, copy this ID into it.</p>
      {SUPPORT.coffee && <a href={SUPPORT.coffee} target="_blank" rel="noreferrer" className="btn mt-3">Without UPI: buy me a coffee</a>}
      <p className="mt-4 border-t-[1.5px] border-line pt-3 text-sm">This site does not see payments. If I should know that it was you, <Link to="/support?kind=thanks#write" className="font-bold underline">leave a note</Link>.</p>
      <button className="mt-3 text-sm font-semibold underline" onClick={onBack}>Back to the plates</button>
    </div>
  )
}

const Way = ({ colour, title, text, to, go }: { colour: 'violet' | 'pink' | 'orange'; title: string; text: string; to: string; go: string }) => {
  const inside = <><span className="title text-xl leading-tight">{title}</span><span className="mt-1.5 text-sm leading-relaxed text-muted">{text}</span><span className="mt-auto pt-4 font-bold underline decoration-2 underline-offset-4">{go}</span></>
  const tilt = tiltOf(title)
  if (to.startsWith('/')) return <Note to={to} colour={colour} tilt={tilt} className="h-full">{inside}</Note>
  return <a href={to} target="_blank" rel="noreferrer" data-note={colour} className="note note-link stick h-full" style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}>{inside}</a>
}

/** The phone offers its own ways to share. Elsewhere, the link goes into the clipboard. */
function Share() {
  const [done, setDone] = useState(false)
  // The front desk counts that somebody came through a friend.
  const url = `${location.origin}/?from=friend`
  const text = 'Practice for frontend interviews with real problems, and a mock interview out loud. Free, and without an account.'
  async function share() {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) return void navigator.share({ title: 'Engineering Gym', text, url }).catch(() => {})
    await navigator.clipboard.writeText(`${text} ${url}`)
    setDone(true)
  }
  return (
    <button onClick={() => void share()} data-note="teal" className="note note-link stick h-full w-full text-left" style={{ '--tilt': '-1deg' } as React.CSSProperties}>
      <span className="title text-xl leading-tight">Bring a friend</span>
      <span className="mt-1.5 text-sm leading-relaxed text-muted">Somebody you know has an interview soon. Send them here.</span>
      <span role="status" className="mt-auto pt-4 font-bold underline decoration-2 underline-offset-4">{done ? 'Copied. Now paste it to them' : 'Share the link'}</span>
    </button>
  )
}

/** Notes of people who allowed it. */
function Wall() {
  const [notes, setNotes] = useState<Thanks[]>()
  const { messages } = useAccount()
  useEffect(() => void api<Thanks[]>('GET', '/messages/wall').then(setNotes, () => {}), [])
  if (!notes || (!notes.length && !messages)) return null
  const colours = ['yellow', 'green', 'pink', 'blue', 'orange', 'violet', 'teal'] as const
  return (
    <section className="mt-16">
      <h2 className="title text-4xl">The wall</h2>
      {notes.length ? (
        <ul className="mt-6 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {notes.map(({ text, name }, i) => <li key={text} className="mb-6 break-inside-avoid"><Note colour={colours[i % colours.length]} tilt={tiltOf(text)} index={i}><p className="leading-relaxed break-words whitespace-pre-wrap">{text}</p>{name && <p className="hand mt-2 text-2xl leading-none text-accent">{name}</p>}</Note></li>)}
        </ul>
      ) : <p className="mt-4 flex items-center gap-3 text-muted"><span>Nothing hangs here yet. Yours could be the first.</span><Arrow className="w-14 -scale-y-100 text-accent" /></p>}
    </section>
  )
}
