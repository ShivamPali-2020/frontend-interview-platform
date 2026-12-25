import { Link } from 'react-router'
import { tracks } from '@/lib/registry'
import type { Way } from '@/lib/today'

/** The path of one topic as a line, with its stations and where you are. */
export function Trail({ way: { track, stations, at } }: { way: Way }) {
  const { title, colour } = tracks[track]!
  return (
    <Link to={`/${track}/path`} data-note={colour} className="sheet block px-5 pt-4 pb-3 transition-colors hover:bg-raised sm:px-6">
      <span className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="title text-2xl">{title}</span>
        <span className="hand text-2xl leading-tight text-muted">{at < 0 ? 'You are at the end' : `station ${at + 1} of ${stations.length}: ${stations[at]!.title}`}</span>
      </span>
      <span aria-hidden className="relative flex h-13 items-center justify-between">
        <i className="absolute inset-x-1 h-2.5 rounded-full bg-note" />
        {stations.map(({ title, behind }, i) => (
          <span key={title} className={`hand relative grid place-items-center rounded-full border-[1.5px] leading-none ${i === at ? 'size-[min(2.9rem,10vw)] border-you bg-you text-3xl text-white' : `size-[min(2rem,6.6vw)] border-edge text-xl ${behind ? 'bg-ink text-canvas' : 'bg-canvas'}`}`}>{i + 1}</span>
        ))}
      </span>
    </Link>
  )
}
