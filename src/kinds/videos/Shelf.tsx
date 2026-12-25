import { Link } from 'react-router'
import { Tick } from '@/design/board'
import type { Row } from '@/lib/useProgress'
import { thumbnail } from './youtube'

/** All videos of a series, to pick one. */
export function Shelf({ row }: { row: Row }) {
  const next = row.seasons!.flatMap((season) => season.videos).find((video) => video.ep && !row.finished?.includes(video.id))
  return (
    <section>
      <header className="flex flex-wrap items-baseline gap-x-4">
        <h2 className="title text-4xl"><span className="marker">{row.title}</span></h2>
        <p className="hand text-xl text-muted">{row.label}</p>
      </header>
      <p className="mt-2 max-w-prose text-muted">By {row.author}, on YouTube. Your notes and what you want to see again stay next to the video.</p>
      {next && <Link to={`${row.path}?v=${next.id}`} className="btn-primary mt-6 max-w-full px-6 py-3 text-base whitespace-normal!">{row.started ? 'Go on with' : 'Start with'} “{next.title}”</Link>}
      {row.seasons!.map((season) => (
        <section key={season.title} className="mt-9">
          {row.seasons!.length > 1 && <h3 className="title mb-5 text-2xl">{season.title}</h3>}
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-x-6 gap-y-4 sm:gap-y-8">
            {season.videos.map((video) => {
              const seen = row.finished?.includes(video.id)
              return (
                <li key={video.id}>
                  <Link to={`${row.path}?v=${video.id}`} className="group block max-sm:flex max-sm:items-center max-sm:gap-4">
                    <span className="relative block shrink-0 overflow-hidden rounded-xl border-[1.5px] border-edge bg-pen max-sm:w-36">
                      <img src={thumbnail(video.id)} alt="" loading="lazy" className={`aspect-video w-full object-cover transition duration-300 group-hover:scale-105 ${seen ? 'opacity-40' : ''}`} />
                      <span className="absolute right-2 bottom-2 rounded-md bg-pen px-1.5 py-0.5 text-xs font-semibold text-white">{video.length}</span>
                      {seen && <Tick className="absolute inset-0 m-auto size-14 text-white" />}
                    </span>
                    <span className="block leading-snug font-semibold sm:mt-2.5 group-hover:text-accent">{video.ep && `${video.ep}. `}{video.title}{seen && <span className="sr-only"> (watched)</span>}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </section>
  )
}
