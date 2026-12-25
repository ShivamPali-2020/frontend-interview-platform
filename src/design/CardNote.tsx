import { ViewTransition } from 'react'
import { tracks } from '@/lib/registry'
import type { Row } from '@/lib/useProgress'
import { Drawn, Note, Tick, tiltOf } from './board'
import { Scene } from './Scene'

/** An exercise as a sticky note. It grows into its page when you open it. Without a picture of its own, it can show a `doodle`. */
export function CardNote({ row, index, doodle }: { row: Row; index?: number; doodle?: string[] }) {
  const { slug, path, track, title, part, order, picture, minutes, concepts, setting, practiceTitle, label, started, done, due } = row
  return (
    <ViewTransition name={`note-${slug}`} default="none" share="auto">
      <Note to={path} colour={tracks[track]!.colour} tilt={tiltOf(slug)} index={index} className="h-full min-w-0">
        <Scene card={row} className="mx-auto -mt-1 mb-3 h-28 max-w-full" />
        {doodle && part && <Drawn viewBox="-4 -4 208 118" paths={doodle} delay={0.4} className="mx-auto mb-3 h-28 max-w-full" />}
        {picture && <img src={picture} alt="" loading="lazy" className="mb-4 aspect-video w-full object-cover" />}
        {part && <span className="hand text-4xl leading-none">{order}</span>}
        <span className="title text-xl leading-tight">{title}</span>
        <span className="mt-1.5 text-sm text-muted">{practiceTitle ? `Then practise: ${practiceTitle}` : (concepts?.join(', ') ?? setting)}</span>
        <span className="mt-auto flex items-end justify-between gap-3 pt-4 text-sm font-semibold">
          <span className={due ? 'text-fail' : done ? 'text-pass' : started ? 'text-accent' : 'text-muted'}>{label}</span>
          {minutes && <span className="hand text-lg leading-none">{minutes} min</span>}
        </span>
        {done && !due && <Tick className="absolute top-3 right-3 size-10 text-pass" delay={0.3} />}
      </Note>
    </ViewTransition>
  )
}
