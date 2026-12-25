import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { tracks } from '@/lib/registry'
import { ROLES } from '@/lib/roles'
import type { Row } from '@/lib/useProgress'
import { courseOf } from '.'
import { secondsOf, thumbnail } from './youtube'

/** Playlists as folders. In a topic that several roles share, each role has its own. */
export const Playlists = ({ rows }: { rows: Row[] }) =>
  [...Map.groupBy(rows, (row) => row.roles?.[0])].map(([role, own]) => (
    <section key={role ?? 'all'}>
      {role && <header className="flex flex-wrap items-baseline gap-x-4"><h2 className="title text-3xl">{ROLES[role].title}</h2><p className="hand text-2xl text-muted">{ROLES[role].about}</p></header>}
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-x-8 gap-y-6">
        {own.map((row, i) => <li key={row.slug} className="grid"><Playlist row={row} index={i} /></li>)}
      </ul>
    </section>
  ))

/** The first videos look out of the folder. A click opens all of them. With `topic`, its tab also says where it belongs. */
export function Playlist({ row, index = 0, topic = false }: { row: Row; index?: number; topic?: boolean }) {
  const videos = courseOf(row)
  const { title, colour } = tracks[row.track]!
  const hours = Math.round(videos.reduce((sum, video) => sum + secondsOf(video.length), 0) / 3600)
  return (
    <Link to={row.path} data-note={colour} className="stick group relative flex flex-col pt-28 text-pen" style={{ '--i': index } as CSSProperties}>
      <i aria-hidden className="absolute inset-x-2.5 top-14 bottom-5 rounded-2xl border-[1.5px] border-edge bg-[color-mix(in_oklab,var(--color-note),#000_13%)]" />
      {videos.slice(0, 3).map(({ id }, i) => (
        <img key={id} src={thumbnail(id)} alt="" loading="lazy" className="absolute aspect-video w-[44%] rounded-lg border-[1.5px] border-edge bg-pen object-cover transition-transform duration-500 ease-spring group-hover:-translate-y-3 group-focus-visible:-translate-y-3" style={{ left: `${3 + i * 25}%`, top: [32, 23, 30][i], rotate: `${[-5, 1, 6][i]}deg`, transitionDelay: `${i * 45}ms` }} />
      ))}
      <span className="relative z-1 -mb-[1.5px] w-fit rounded-t-xl border-[1.5px] border-b-0 border-edge bg-note px-4 pt-1 pb-0.5 text-sm font-bold">{topic && `${title}, `}{videos.length} videos</span>
      <span className="relative flex flex-1 flex-col rounded-2xl rounded-tl-none border-[1.5px] border-edge bg-note px-5 pt-4 pb-4 shadow-[0_16px_22px_-18px_#000a]">
        <span className="title text-2xl leading-tight">{row.title}</span>
        <span className="mt-0.5 text-pen/75">by {row.author}</span>
        <span className="mt-auto flex items-baseline justify-between gap-3 pt-5"><span className="hand text-2xl leading-none">{hours} hours</span><span className="text-sm font-semibold text-pen/75">{row.label}</span></span>
      </span>
    </Link>
  )
}
