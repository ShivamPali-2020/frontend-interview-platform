import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Folder } from '@/design/Folder'
import { useAfter } from '@/features/path/GoOn'
import { getEpisodes, saveEpisode, type Episode } from '@/lib/db'
import type { Card, Video } from '@/lib/registry'
import { isFor, useRoles } from '@/lib/roles'
import { courseOf } from '.'
import { Player } from './Player'
import { thumbnail, videoUrl } from './youtube'

const CONFIDENCE = ['Not rated', 'Shaky', 'Okay', 'Solid']

/** The player, your notes, and all videos of one series. */
export default function Series({ card }: { card: Card }) {
  const saved = useLiveQuery(getEpisodes)
  const roles = useRoles()
  const [params, setParams] = useSearchParams()
  const [playing, setPlaying] = useState(false)
  const [show, setShow] = useState<'All' | 'To revise'>('All')

  const seasons = card.seasons!
  const all = seasons.flatMap((s) => s.videos)
  const course = courseOf(card)
  const recordOf = (id: string) => saved?.find((e) => e.url === videoUrl(id))
  const isDone = (v: Video) => !!recordOf(v.id)?.done
  const done = course.filter(isDone).length
  const current = all.find((v) => v.id === params.get('v')) ?? course.find((v) => !isDone(v)) ?? all[0]!
  const following = course[course.findIndex((v) => v.id === current.id) + 1]
  // The path often goes on with an exercise, and not with the next video.
  const after = useAfter(current.id)
  if (!saved || !roles) return null

  function open(id: string) {
    setParams({ v: id }, { replace: true })
    setPlaying(true)
  }

  async function finish() {
    await saveEpisode({ title: current.title, url: videoUrl(current.id) }, { done: true })
    if (current.ep && following) open(following.id)
  }

  return (
    <div className="mx-auto grid max-w-7xl items-start gap-x-8 gap-y-3 px-5 pt-4 pb-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <p className="lg:col-span-2"><Link to={isFor(card, roles) ? `/${card.track}/watch` : '/library'} className="font-bold text-accent underline underline-offset-4 hover:text-ink">Back to all folders</Link></p>
      <section>
        <Player video={current} playing={playing} onPlay={() => open(current.id)} />
        <Details key={current.id} video={current} record={recordOf(current.id)} hasNext={!!current.ep && !!following} onFinish={finish}>
          {after && after.slug !== following?.id && <p className="hand mt-4 text-2xl leading-tight text-muted">On your path, <Link to={after.path} className="text-accent underline decoration-2 underline-offset-4 hover:text-ink">“{after.title}”</Link> comes next.</p>}
        </Details>
      </section>

      <aside className="max-lg:mt-5 lg:sticky lg:top-(--header) lg:flex lg:h-[calc(100dvh-var(--header)-1rem)] lg:flex-col">
        <div className="note mb-3">
          <h1 className="title text-2xl leading-tight">{card.title}</h1>
          <p className="text-sm">by {card.author}</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full border-[1.5px] border-pen" role="progressbar" aria-label="Videos watched" aria-valuenow={done} aria-valuemax={course.length}>
            <motion.div className="h-full origin-left bg-pen" initial={{ scaleX: 0 }} animate={{ scaleX: done / course.length }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
          </div>
          <p className="hand mt-1 text-lg">{done} of {course.length} watched</p>
        </div>
        <Folder label="Videos" tabs={['All', 'To revise']} value={show} onChange={setShow} className="flex-1">
          <div className="space-y-6 overflow-auto overscroll-contain p-3">
            {seasons.map((season) => {
              const videos = season.videos.filter((v) => show === 'All' || recordOf(v.id)?.revise)
              return (
                videos.length > 0 && (
                  <section key={season.title}>
                    <h2 className="mb-1 flex justify-between px-2 text-sm font-bold">
                      {season.title}
                      <a href={season.playlist} target="_blank" rel="noreferrer" className="font-normal text-muted underline hover:text-ink">YouTube</a>
                    </h2>
                    <ul>
                      {videos.map((v) => (
                        <li key={v.id}>
                          <button onClick={() => open(v.id)} aria-current={v.id === current.id} className="relative flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-raised">
                            {v.id === current.id && <motion.span layoutId="now" className="absolute inset-0 rounded-xl border-2 border-accent" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                            <span className="relative w-24 shrink-0 overflow-hidden rounded-lg bg-pen">
                              <img src={thumbnail(v.id)} alt="" loading="lazy" className={`aspect-video w-full object-cover ${isDone(v) ? 'opacity-35' : ''}`} />
                              {isDone(v) && <span className="hand absolute inset-0 grid place-items-center text-lg text-white">Watched</span>}
                            </span>
                            <span className="relative min-w-0 text-sm">
                              <span className="line-clamp-2 leading-snug font-semibold">{v.ep && `${v.ep}. `}{v.title}</span>
                              <span className="mt-1 flex items-center gap-2 text-xs text-muted">{v.length}{v.language && <span className="rounded-md border border-line px-1.5 font-semibold">{v.language}</span>}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              )
            })}
            {show === 'To revise' && !all.some((v) => recordOf(v.id)?.revise) && <p className="p-2 text-sm text-muted">Mark a video with “Revise later”, and it appears here.</p>}
          </div>
        </Folder>
      </aside>
    </div>
  )
}

type DetailsProps = { video: Video; record?: Episode; hasNext: boolean; onFinish: () => void; children: ReactNode }

function Details({ video, record, hasNext, onFinish, children }: DetailsProps) {
  const [notes, setNotes] = useState(record?.notes ?? '')
  const save = (changes: Partial<Episode>) => saveEpisode({ title: video.title, url: videoUrl(video.id) }, changes)
  return (
    <div className="rise mt-6">
      <h2 className="title text-3xl leading-tight sm:text-4xl">{video.title}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {record?.done ? (
          <button className="btn" onClick={() => save({ done: false })}><span className="text-pass">Watched</span>, undo</button>
        ) : (
          <button className="btn-primary" onClick={onFinish}>{hasNext ? 'Mark watched and play next' : 'Mark watched'}</button>
        )}
        <select aria-label="Confidence" className="field py-1.5" value={record?.confidence ?? 0} onChange={(e) => save({ confidence: Number(e.target.value) as Episode['confidence'] })}>
          {CONFIDENCE.map((label, value) => <option key={label} value={value}>{label}</option>)}
        </select>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" className="size-4 accent-accent" checked={record?.revise ?? false} onChange={(e) => save({ revise: e.target.checked })} />
          Revise later
        </label>
      </div>
      {children}
      <label htmlFor="notes" className="hand mt-6 block text-xl text-accent">Notes, saved as you type</label>
      <textarea
        id="notes"
        rows={7}
        className="field mt-1 w-full leading-relaxed"
        placeholder="What surprised you? What would an interviewer ask about this?"
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value)
          void save({ notes: e.target.value })
        }}
      />
    </div>
  )
}
