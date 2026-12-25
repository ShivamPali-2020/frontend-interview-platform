import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { Logo, Pointer, Selected } from '@/design/board'
import '@/design/styles.css'
import { Face } from '@/features/interview/Face'
import type { Name } from '@/features/interview/people'
import type { Colour } from '@/lib/registry'

/** On a real bar, the heaviest plate comes first. */
const Plate = ({ name, colour, height }: { name: string; colour: Colour; height: number }) => (
  <span data-note={colour} style={{ height }} className="grid w-19 shrink-0 place-items-center rounded-[18px] border-2 border-pen bg-note text-pen shadow-[inset_9px_0_0_#ffffff66,inset_-9px_0_0_#17161c12]">
    <span className="text-[1.65rem] font-extrabold whitespace-nowrap [writing-mode:vertical-rl]">{name}</span>
  </span>
)
const Collar = () => <i className="h-21 w-5 shrink-0 rounded-[6px] border-2 border-edge bg-line" />

const Caller = ({ name, colour, className }: { name: Name; colour: Colour; className: string }) => (
  <figure data-note={colour} className={`absolute size-52 overflow-hidden rounded-[2rem] border-2 border-edge bg-note ${className}`}><Face name={name} className="absolute inset-x-3 -bottom-1" /></figure>
)

/** The picture that a chat shows next to a link to this site. `build/preview.ts` takes a photo of it. */
const Billboard = () => (
  <div id="billboard" className="dots relative h-[630px] w-[1200px] overflow-hidden">
    <p className="title absolute top-11 left-16 flex items-center gap-4 text-[2.6rem] leading-none"><Logo className="size-14" /> Engineering Gym</p>
    <Selected className="absolute top-34 left-15 w-fit"><h1 className="title px-2 py-1 text-[6.2rem] leading-[0.95]">Train for your<br />next interview.</h1></Selected>
    <Caller name="Meera" colour="pink" className="top-12 right-13 rotate-3" />
    <Caller name="Rishi" colour="orange" className="top-45 right-49 -rotate-4" />
    <span className="absolute top-83 right-16 scale-150"><Pointer name="So, why?" colour="#c93066" /></span>
    <div className="absolute inset-x-0 bottom-9 flex h-48 items-center justify-center gap-1">
      <i className="absolute inset-x-0 h-7 border-y-2 border-edge bg-raised" />
      <div className="relative flex items-center gap-1"><Plate name="CSS" colour="orange" height={132} /><Plate name="JavaScript" colour="yellow" height={192} /><Collar /></div>
      <p className="hand relative mx-2 grid h-24 place-items-center rounded-2xl border-2 border-edge bg-panel px-8 text-[2.9rem] leading-none text-accent">real problems, out loud, for free</p>
      <div className="relative flex items-center gap-1"><Collar /><Plate name="React" colour="blue" height={192} /><Plate name="Design" colour="pink" height={132} /></div>
    </div>
  </div>
)

/** For phones and for the results of a search, which cannot use a drawing with lines. They cut the corners themselves. */
const Icon = () => <div id="icon" className="size-48 bg-[#ffd84d]"><Logo className="size-48" /></div>

createRoot(document.body).render(<MemoryRouter><Billboard /><Icon /></MemoryRouter>)
