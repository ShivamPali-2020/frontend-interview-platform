import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { Playlist } from '@/kinds/videos/Playlist'
import { videoUrl } from '@/kinds/videos/youtube'
import { addEpisodes, deleteEpisode, saveEpisode, type Episode } from '@/lib/db'
import { tracks } from '@/lib/registry'
import { useProgress } from '@/lib/useProgress'

/** The playlists of all topics, the documentation, your own links, and the people behind all that. */
export default function Library() {
  const progress = useProgress()
  if (!progress) return null
  const series = progress.rows.filter((row) => row.seasons)
  const known = new Set(series.flatMap((row) => row.seasons!.flatMap((season) => season.videos.map((video) => videoUrl(video.id)))))
  const makers = [...new Set(series.map((row) => row.author!))]

  return (
    <div className="mx-auto max-w-6xl px-5 pt-7 pb-20">
      <header className="rise max-w-2xl">
        <h1 className="title text-6xl leading-none sm:text-8xl">Library</h1>
        <p className="mt-5 text-xl text-pretty text-muted">Everything to watch and to read, in one place, and the people who made it.</p>
      </header>

      <h2 className="title mt-12 text-3xl">Folders</h2>
      <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-x-8 gap-y-6">
        {series.map((row, i) => <li key={row.slug} className="grid"><Playlist row={row} index={i} topic /></li>)}
      </ul>

      <div className="mt-16 grid items-start gap-x-8.5 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        <Part title="Official docs">
          <Lines>
            {Object.entries(tracks).filter(([, { resources }]) => resources?.length).map(([slug, { title, resources }]) => (
              <li key={slug} className="px-4.5 py-3">
                <h3 className="font-bold">{title}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">
                  {resources!.map(({ title, to }, i) => <span key={to}>{i > 0 && ', '}<Link to={to} {...(/^https:/.test(to) && { target: '_blank', rel: 'noreferrer' })} className="underline underline-offset-3 hover:text-ink">{title}</Link></span>)}
                </p>
              </li>
            ))}
          </Lines>
        </Part>
        <Own episodes={progress.episodes.filter((episode) => !known.has(episode.url))} />
        <Part title="Thank you">
          <Lines>
            {[
              [makers.slice(0, -1).join(', ') + ' and ' + makers.at(-1), 'For their videos. They play from YouTube, so every view counts for them.'],
              ['React, MDN, TypeScript and web.dev', 'For documentation that one likes to read.'],
              ['React, Vite, Tailwind CSS, Motion, Dexie, Monaco and Excalidraw', 'For the free tools that this site is made of.'],
            ].map(([who, why]) => <li key={who} className="px-4.5 py-3"><p className="font-bold">{who}</p><p className="mt-0.5 text-sm text-muted">{why}</p></li>)}
          </Lines>
        </Part>
      </div>
    </div>
  )
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="min-w-0"><h2 className="title mb-3.5 text-[1.75rem] leading-tight">{title}</h2>{children}</section>
const Lines = ({ children }: { children: ReactNode }) => <ul className="sheet divide-y-[1.5px] divide-line">{children}</ul>

/** Articles or other videos. */
function Own({ episodes }: { episodes: Episode[] }) {
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')

  async function add(event: SubmitEvent) {
    event.preventDefault()
    const rejected = await addEpisodes(text)
    setText(rejected.join('\n'))
    setMessage(rejected.length ? 'What is left above is no link, or you have it already.' : 'Added.')
  }

  return (
    <Part title="Your own links">
      <div className="rounded-[18px] border-[1.5px] border-dashed border-edge p-5">
        {episodes.length > 0 && (
          <ul className="-mt-2 mb-4 divide-y-[1.5px] divide-line">
            {episodes.map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-2.5">
                <input type="checkbox" className="size-4 shrink-0 accent-accent" aria-label={`Finished ${e.title}`} checked={e.done} onChange={(ev) => saveEpisode(e, { done: ev.target.checked })} />
                <a href={e.url} target="_blank" rel="noreferrer" className="mr-auto min-w-0 font-semibold break-words hover:text-accent">
                  {e.title}
                  {e.notes && <span className="block font-normal text-muted">{e.notes}</span>}
                </a>
                <button className="text-sm text-muted hover:text-fail" onClick={() => confirm(`Delete "${e.title}" and its notes?`) && deleteEpisode(e.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={add}>
          <label htmlFor="episodes" className="hand text-2xl leading-tight text-accent">Paste a video or an article</label>
          <textarea id="episodes" rows={2} className="field mt-2.5 block w-full" placeholder={'https://…\nor: A title | https://…'} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-3 flex items-center justify-between gap-4"><p className="text-sm text-muted">Only you see them.</p><button className="btn" disabled={!text.trim()}>Add</button></div>
          <p role="status" className="mt-2 text-sm text-muted empty:hidden">{message}</p>
        </form>
      </div>
    </Part>
  )
}
