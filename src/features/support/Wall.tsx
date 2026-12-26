import { useId } from 'react'
import { tiltOf } from '@/design/board'
import { useLetters } from '@/features/news/letters'
import type { Thanks } from '@/lib/api'
import { PLATES, platesOf, rupees, type Plate } from './support'
import { Things } from './Things'

/** Shelves under an awning, as at a tea stall. What people gave stands there with their name, and the last places are free. */
export function Wall({ treats, onTake }: { treats: Thanks[]; onTake: (plate: Plate) => void }) {
  // Yours is there at once. Everybody else sees it when the team has found the payment.
  const waiting = useLetters(true).filter(({ things, pinned }) => things && !pinned)
  return (
    <section id="wall" className="mt-16 scroll-mt-28">
      <h2 className="title text-4xl">The wall</h2>
      <p className="mt-2 max-w-prose text-muted">{treats.length ? 'Everything on these shelves was a treat from somebody. Thank you!' : 'Whatever you treat me to stands here, with your name on it. The first one could be yours.'}</p>
      <div data-note="orange" className="mt-6 overflow-clip rounded-3xl border-[1.5px] border-edge bg-note text-pen">
        <Awning />
        <ul className="shelves px-2 sm:px-5">
          {waiting.map((treat) => <Place key={treat.id} {...treat} hot note="Only you see it yet" />)}
          {treats.map((treat, i) => <Place key={`${treat.name}${treat.text}${i}`} {...treat} hot={i < 3} />)}
          {PLATES.map((plate) => (
            <li key={plate.name}>
              <button className="group ghost block w-full pt-3" onClick={() => onTake(plate)}>
                <Things plates={[plate]} />
                <Label name={`${plate.name}?`} />
                <span className="mt-1 block text-sm leading-none tabular-nums">{rupees(plate.rupees)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** The label at the edge of a shelf. A long name is written smaller, so that all of it fits. */
const Label = ({ name, tilt = 0 }: { name: string; tilt?: number }) => (
  <span className={`label hand relative z-1 mx-auto mt-1.5 block w-fit max-w-[96%] rounded-md border-[1.5px] border-pen bg-white px-1.5 pb-0.5 text-center leading-[1.02] break-words transition-[rotate] duration-300 group-hover:rotate-0! ${name.length > 12 ? 'text-[1.12rem]' : 'text-[1.4rem]'}`} style={{ rotate: `${tilt}deg` }}>{name}</span>
)

type PlaceProps = Thanks & { /** Fresh from the kitchen: it steams. */ hot?: boolean; note?: string }

/** One treat. If there are words, a click shows them. */
function Place({ name, text, things, hot, note }: PlaceProps) {
  const id = useId()
  const plates = platesOf(things)
  const inside = (
    <>
      <Things plates={plates} />
      <Label name={name ?? 'A friend'} tilt={tiltOf(name ?? '')} />
      <span className="sr-only">gave: {plates.map((plate) => plate.name).join(', ')}</span>
      {note && <span className="mt-1 block text-center text-xs leading-tight">{note}</span>}
      {text && <svg viewBox="0 0 26 24" aria-hidden className="absolute top-2 right-1 w-6.5 transition-transform duration-300 ease-spring group-hover:scale-125" fill="#fff" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 2h20v14h-9l-6 6v-6h-5z" strokeLinejoin="round" /><path d="M8 7h10M8 11h6" /></svg>}
    </>
  )
  return (
    <li className={`${hot ? 'hot dropped' : ''} ${plates.length > 2 ? 'col-span-2' : ''}`}>
      {text ? <button popoverTarget={id} aria-label={`What ${name ?? 'a friend'} wrote`} className="group relative block w-full pt-3">{inside}</button> : <div className="group relative pt-3">{inside}</div>}
      {text && <div id={id} popover="auto" className="words w-64 bg-transparent p-3"><p data-note="yellow" className="note break-words whitespace-pre-wrap">{text}<span className="hand mt-2 text-2xl leading-none text-accent">{name}</span></p></div>}
    </li>
  )
}

const Awning = () => (
  <svg aria-hidden className="block h-14 w-full" stroke="#17161c" strokeWidth="2.5">
    <pattern id="awning" width="72" height="70" patternUnits="userSpaceOnUse"><path d="M0 -4h36v38a18 18 0 0 1 -36 0z" fill="#ffd84d" /><path d="M36 -4h36v38a18 18 0 0 1 -36 0z" fill="#fff" /></pattern>
    <rect width="100%" height="56" fill="url(#awning)" stroke="none" />
  </svg>
)
