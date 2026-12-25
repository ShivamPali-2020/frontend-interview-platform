import { Drawn, Note } from '@/design/board'
import { outputOf } from '@/lib/output'
import { tracks } from '@/lib/registry'

const CONSOLE = ['M30 14H176a7 7 0 0 1 7 7V97a7 7 0 0 1 -7 7H30a7 7 0 0 1 -7 -7V21a7 7 0 0 1 7 -7z', 'M40 34L52 43L40 52', 'M64 52H98', 'M40 68L52 77L40 86', 'M66 72c0 -13 21 -13 21 -1c0 8 -10 7 -10 14', 'M77 93v0.5']
const SPEECH = ['M30 20h82a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H70L50 88V68H30a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z', 'M136 44h40a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6h-6v16l-16-16h-18a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z']
export const WARM_UP = 5

/** A short piece of code to call before it runs. In a topic without that, two questions to answer out loud. */
export function WarmUp({ track = '', index }: { track?: string; index?: number }) {
  const [to, colour, picture, title, about] = outputOf(track)
    ? [`/${track}/output`, tracks[track]!.colour, CONSOLE, 'Predict, then run it', 'Say what the code does, before the browser does it']
    : ['/interview/quick', 'green' as const, SPEECH, 'Answer before you look', 'Two interview questions, out loud']
  return (
    <Note to={to} colour={colour} tilt={-1.2} index={index} className="min-w-0">
      <Drawn viewBox="0 0 206 118" paths={picture} className="mx-auto -mt-1 mb-3 h-28 max-w-full" />
      <span className="title text-xl leading-tight">{title}</span>
      <span className="mt-1.5 text-sm text-muted">{about}</span>
      <span className="hand mt-auto pt-4 text-right text-lg leading-none">{WARM_UP} min</span>
    </Note>
  )
}
