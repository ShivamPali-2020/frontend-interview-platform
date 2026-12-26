import { useState, ViewTransition } from 'react'
import { Link } from 'react-router'
import { Diagram } from '@/design/Diagram'
import { Folder } from '@/design/Folder'
import { Footer, Heading, Lesson, Page, Title } from '@/design/Lesson'
import { Pills } from '@/design/Pills'
import { Scene } from '@/design/Scene'
import { Tutor } from '@/features/ai/Tutor'
import { Wrong } from '@/features/support/SupportNote'
import { Player } from '@/kinds/videos/Player'
import { thumbnail } from '@/kinds/videos/youtube'
import { Lab } from '@/lab/Lab'
import { cards } from '@/lib/registry'
import type { Example } from '@/lib/teaching'
import type { Design } from './load'

const videos = cards.flatMap(({ path, title, seasons = [] }) => seasons.flatMap((season) => season.videos).map((video) => ({ ...video, series: title, path: `${path}?v=${video.id}` })))
export const videoOf = (id: string) => videos.find((video) => video.id === id)

/** The lesson, and next to it a lab, videos about the same ideas, and the tutor. */
export function Learn({ design, onDone }: { design: Design; onDone: () => void }) {
  const { slug, lesson, difficulty, minutes, stops, plan, drawing, sources } = design
  const [open, setOpen] = useState<Example | undefined>(() => lesson.steps.flatMap((step) => step.blocks).find((block) => typeof block === 'object' && 'run' in block))
  const sides = [...(open ? ['Lab'] : []), 'Videos', 'Tutor']
  const [side, setSide] = useState(sides[0]!)

  function run(example: Example) {
    setOpen(example)
    setSide('Lab')
  }

  return (
    <div data-full className="workspace lg:grid-cols-2">
      <Folder label="The lesson" tabs={['Learn']} value="Learn">
        <Page>
          <Lesson lesson={lesson} picture={<div className="sheet px-4 py-6 sm:px-7"><Diagram {...plan} /><p className="hand mt-4 text-lg text-accent">Move the boxes, if you like.{drawing && ' Later you draw it yourself.'}</p></div>} open={open} onRun={run}>
            <ViewTransition name={`note-${slug}`} default="none" share="auto">
              <div className="note mb-6 w-fit max-w-full">
                <Scene card={design} className="mb-3 h-28 self-start" />
                <Title>{lesson.topic}</Title>
                <p className="hand mt-1.5 text-xl">{difficulty}, about {minutes} minutes in {stops!.length} steps</p>
              </div>
            </ViewTransition>
          </Lesson>
          {sources && (
            <section>
              <Heading>Where this comes from</Heading>
              <ul className="max-w-prose list-disc space-y-1.5 pl-5 marker:text-accent">
                {sources.map(([title, address]) => <li key={address}><a href={address} target="_blank" rel="noreferrer" className="font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink">{title}</a></li>)}
              </ul>
            </section>
          )}
          <Footer><button className="btn-primary px-5 py-2.5 text-base" onClick={onDone}>I get it. Let me break something</button></Footer>
          <Wrong />
        </Page>
      </Folder>
      <div id="side" className="flex min-h-0 min-w-0 scroll-mt-(--header) flex-col gap-1">
        <Pills label="Lab, videos or tutor" options={sides} value={side} onChange={setSide} className="min-h-11 shrink-0" />
        {/* All of them stay alive, so nothing is lost. */}
        {open && <div className={side === 'Lab' ? 'contents' : 'hidden'}><Lab key={open.run} files={{ [open.file]: open.run }} /></div>}
        <div className={side === 'Tutor' ? 'contents' : 'hidden'}><Tutor lesson={{ ...design, title: lesson.topic }} open={open} onRun={run} /></div>
        {side === 'Videos' && <Videos ids={design.videos} />}
      </div>
    </div>
  )
}

function Videos({ ids }: { ids: string[] }) {
  const own = ids.map((id) => videoOf(id)!)
  const [shown, setShown] = useState(own[0]!)
  const [playing, setPlaying] = useState(false)
  return (
    <section aria-label="Videos" className="min-h-0 flex-1 space-y-4 overflow-auto overscroll-contain">
      <Player video={shown} playing={playing} onPlay={() => setPlaying(true)} />
      <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="title text-xl">{shown.title}</span>
        <Link to={shown.path} className="text-sm font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink">Take notes on it in “{shown.series}”</Link>
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {own.filter((video) => video !== shown).map((video) => (
          <li key={video.id}>
            <button className="sheet flex w-full items-center gap-3 overflow-hidden p-2 text-left text-sm hover:bg-raised" onClick={() => { setShown(video); setPlaying(true) }}>
              <img src={thumbnail(video.id)} alt="" loading="lazy" className="aspect-video w-24 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0"><span className="line-clamp-2 leading-snug font-semibold">{video.title}</span><span className="text-xs text-muted">{video.length}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
