import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { episodes as course, seasons, thumbnail, videoUrl, type Video } from '../course'
import { addEpisodes, deleteEpisode, getEpisodes, saveEpisode, type Episode } from '../db'

const CONFIDENCE = ['Not rated', 'Shaky', 'Okay', 'Solid']
const all = seasons.flatMap((s) => s.videos)

export function Episodes() {
  const saved = useLiveQuery(getEpisodes)
  const [params, setParams] = useSearchParams()
  const [playing, setPlaying] = useState(false)
  const [reviseOnly, setReviseOnly] = useState(false)
  if (!saved) return null

  const recordOf = (id: string) => saved.find((e) => e.url === videoUrl(id))
  const isDone = (v: Video) => !!recordOf(v.id)?.done
  const done = course.filter(isDone).length
  const current = all.find((v) => v.id === params.get('v')) ?? course.find((v) => !isDone(v)) ?? all[0]!
  const following = course[course.findIndex((v) => v.id === current.id) + 1]
  const own = saved.filter((e) => !all.some((v) => videoUrl(v.id) === e.url))

  function open(id: string, play = true) {
    setParams({ v: id }, { replace: true })
    setPlaying(play)
  }

  async function finish() {
    await saveEpisode({ title: current.title, url: videoUrl(current.id) }, { done: true })
    if (current.ep && following) open(following.id)
  }

  return (
    <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
      <section>
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-panel">
          {playing ? (
            <iframe
              key={current.id}
              className="size-full"
              src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&rel=0`}
              title={current.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button className="group size-full" onClick={() => open(current.id)} aria-label={`Play ${current.title}`}>
              <motion.img key={current.id} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 0.75, scale: 1 }} transition={{ duration: 0.6 }} src={`https://i.ytimg.com/vi/${current.id}/hqdefault.jpg`} alt="" className="size-full object-cover" />
              <span className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-accent text-canvas transition-transform duration-300 group-hover:scale-110">
                <svg viewBox="0 0 24 24" className="ml-1 size-9" fill="currentColor" aria-hidden><path d="M7 4.5v15l12-7.5z" /></svg>
              </span>
            </button>
          )}
        </div>
        <Details key={current.id} video={current} record={recordOf(current.id)} hasNext={!!current.ep && !!following} onFinish={finish} />
      </section>

      <aside className="lg:sticky lg:top-8 lg:flex lg:max-h-[calc(100vh-7rem)] lg:flex-col">
        <div className="flex items-end justify-between">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Namaste JavaScript</h1>
          <span className="text-sm text-muted">{done} of {course.length}</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-raised" role="progressbar" aria-label="Episodes watched" aria-valuenow={done} aria-valuemax={course.length}>
          <motion.div className="h-full origin-left rounded-full bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: done / course.length }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" className="accent-accent" checked={reviseOnly} onChange={(e) => setReviseOnly(e.target.checked)} />
          Only show videos marked for revision
        </label>

        <div className="mt-4 min-h-0 space-y-6 lg:overflow-auto lg:pr-2">
          {seasons.map((season) => {
            const videos = season.videos.filter((v) => !reviseOnly || recordOf(v.id)?.revise)
            return (
              videos.length > 0 && (
                <section key={season.title}>
                  <h2 className="mb-2 flex justify-between text-sm text-muted">
                    {season.title}
                    <a href={season.playlist} target="_blank" rel="noreferrer" className="text-faint hover:text-ink">YouTube</a>
                  </h2>
                  <ul>
                    {videos.map((v) => (
                      <li key={v.id}>
                        <button onClick={() => open(v.id)} aria-current={v.id === current.id} className="relative flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-panel">
                          {v.id === current.id && <motion.span layoutId="now" className="absolute inset-0 rounded-lg border border-accent/50 bg-accent/10" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                          <span className="relative w-24 shrink-0 overflow-hidden rounded-md">
                            <img src={thumbnail(v.id)} alt="" loading="lazy" className={`aspect-video w-full object-cover ${isDone(v) ? 'opacity-40' : ''}`} />
                            {isDone(v) && <span className="absolute inset-0 grid place-items-center text-xs font-medium text-pass">Watched</span>}
                          </span>
                          <span className="relative min-w-0 text-sm">
                            <span className="line-clamp-2 leading-snug">{v.ep && <span className="text-faint">{v.ep}. </span>}{v.title}</span>
                            <span className="mt-0.5 block text-xs text-faint">{v.length}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            )
          })}
          <Own episodes={own.filter((e) => !reviseOnly || e.revise)} />
        </div>
      </aside>
    </div>
  )
}

type DetailsProps = { video: Video; record?: Episode; hasNext: boolean; onFinish: () => void }

function Details({ video, record, hasNext, onFinish }: DetailsProps) {
  const [notes, setNotes] = useState(record?.notes ?? '')
  const save = (changes: Partial<Episode>) => saveEpisode({ title: video.title, url: videoUrl(video.id) }, changes)
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
      <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{video.title}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {record?.done ? (
          <button className="btn" onClick={() => save({ done: false })}><span className="text-pass">Watched</span>, undo</button>
        ) : (
          <motion.button whileTap={{ scale: 0.95 }} className="btn-primary" onClick={onFinish}>{hasNext ? 'Mark watched and play next' : 'Mark watched'}</motion.button>
        )}
        <select aria-label="Confidence" className="field py-1.5" value={record?.confidence ?? 0} onChange={(e) => save({ confidence: Number(e.target.value) as Episode['confidence'] })}>
          {CONFIDENCE.map((label, value) => <option key={label} value={value}>{label}</option>)}
        </select>
        <label className="flex items-center gap-2 text-muted">
          <input type="checkbox" className="accent-accent" checked={record?.revise ?? false} onChange={(e) => save({ revise: e.target.checked })} />
          Revise later
        </label>
      </div>
      <label htmlFor="notes" className="mt-6 block text-sm text-muted">Notes, saved as you type</label>
      <textarea
        id="notes"
        rows={7}
        className="field mt-2 w-full leading-relaxed"
        placeholder="What surprised you? What would an interviewer ask about this?"
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value)
          void save({ notes: e.target.value })
        }}
      />
    </motion.div>
  )
}

/** Links you added yourself, such as articles or other videos. */
function Own({ episodes }: { episodes: Episode[] }) {
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')

  async function add(event: FormEvent) {
    event.preventDefault()
    const rejected = await addEpisodes(text)
    setText(rejected.join('\n'))
    setMessage(rejected.length ? 'The lines left above are duplicates or are missing a title or link.' : 'Added.')
  }

  return (
    <section className="pb-4 text-sm">
      <h2 className="mb-2 text-muted">Your links</h2>
      <ul>
        {episodes.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-2">
            <input type="checkbox" className="accent-accent" aria-label={`Finished ${e.title}`} checked={e.done} onChange={(ev) => saveEpisode(e, { done: ev.target.checked })} />
            <a href={e.url} target="_blank" rel="noreferrer" className="mr-auto hover:text-accent">
              {e.title}
              {e.notes && <span className="block text-faint">{e.notes}</span>}
            </a>
            <button className="text-faint hover:text-fail" onClick={() => confirm(`Delete "${e.title}" and its notes?`) && deleteEpisode(e.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <details>
        <summary className="cursor-pointer text-faint hover:text-ink">Add a link</summary>
        <form onSubmit={add} className="mt-3">
          <label htmlFor="episodes" className="text-muted">One per line: title | link</label>
          <textarea id="episodes" rows={2} className="field mt-2 w-full font-mono" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn mt-2" disabled={!text.trim()}>Add</button>
          <p role="status" className="mt-2 text-muted">{message}</p>
        </form>
      </details>
    </section>
  )
}
