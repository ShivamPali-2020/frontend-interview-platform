import { useState, type SubmitEvent } from 'react'
import { CardNote } from '@/design/CardNote'
import { videoUrl } from '@/kinds/videos/youtube'
import { addEpisodes, deleteEpisode, saveEpisode, type Episode } from '@/lib/db'
import { useProgress } from '@/lib/useProgress'

/** Every series of videos, and the links that you added yourself. */
export default function Watch() {
  const progress = useProgress()
  if (!progress) return null
  const series = progress.rows.filter((row) => row.seasons)
  const known = new Set(series.flatMap((row) => row.seasons!.flatMap((season) => season.videos.map((video) => videoUrl(video.id)))))

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <h1 className="title text-6xl leading-none sm:text-8xl">Watch</h1>
      <p className="mt-5 max-w-prose text-xl text-muted">Good series from YouTube. Your notes and what you want to see again stay next to the video.</p>
      <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-8">
        {series.map((row, i) => <li key={row.slug}><CardNote row={row} index={i} /></li>)}
      </ul>
      <Own episodes={progress.episodes.filter((episode) => !known.has(episode.url))} />
    </div>
  )
}

/** Articles or other videos. */
function Own({ episodes }: { episodes: Episode[] }) {
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')

  async function add(event: SubmitEvent) {
    event.preventDefault()
    const rejected = await addEpisodes(text)
    setText(rejected.join('\n'))
    setMessage(rejected.length ? 'The lines left above are duplicates or are missing a title or link.' : 'Added.')
  }

  return (
    <section className="sheet mt-16 max-w-2xl p-6">
      <h2 className="title text-2xl">Your links</h2>
      <ul className="mt-3 divide-y-[1.5px] divide-line">
        {episodes.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-2.5">
            <input type="checkbox" className="size-4 accent-accent" aria-label={`Finished ${e.title}`} checked={e.done} onChange={(ev) => saveEpisode(e, { done: ev.target.checked })} />
            <a href={e.url} target="_blank" rel="noreferrer" className="mr-auto font-semibold hover:text-accent">
              {e.title}
              {e.notes && <span className="block font-normal text-muted">{e.notes}</span>}
            </a>
            <button className="text-sm text-muted hover:text-fail" onClick={() => confirm(`Delete "${e.title}" and its notes?`) && deleteEpisode(e.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 text-sm">
        <label htmlFor="episodes" className="text-muted">Add articles or videos, one per line: title | link</label>
        <textarea id="episodes" rows={2} className="field mt-2 w-full font-mono" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn mt-2" disabled={!text.trim()}>Add</button>
        <p role="status" className="mt-2 text-muted">{message}</p>
      </form>
    </section>
  )
}
