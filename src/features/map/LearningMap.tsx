import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { CURSORS, Pointer, Tick } from '@/design/board'
import { useCalm } from '@/design/look'
import { getNotes, saveNote, type Sticky } from '@/lib/db'
import { isFor, stackOf, useRoles, type Role } from '@/lib/roles'
import { today } from '@/lib/today'
import { useProgress, type Row } from '@/lib/useProgress'
import { layOut, NOTE, type Spot, type Zone } from './layout'
import { OwnNote } from './OwnNote'
import { useView, type Area } from './useView'

/** All exercises of your roles on one board that you can drag and zoom, with sticky notes of your own. */
export default function LearningMap() {
  const progress = useProgress()
  const roles = useRoles()
  const notes = useLiveQuery(getNotes)
  return progress && roles && notes && <Board key={roles.join()} roles={roles} rows={progress.rows} skipped={progress.skipped} notes={notes} />
}

const around = ({ x, y }: Spot): Area => ({ x: x - 220, y: y - 220, width: NOTE.width + 440, height: NOTE.height + 440 })

function Board({ rows, skipped, roles, notes }: { rows: Row[]; skipped: string[]; roles: Role[]; notes: Sticky[] }) {
  const { zones, width, height } = useMemo(() => layOut(rows.filter((row) => stackOf(roles).includes(row.track) && isFor(row, roles))), [rows])
  // A video is a step of its own, but on the board it is a part of its series.
  const [here] = today(rows, skipped, roles).main?.next?.path.split('?') ?? []
  const next = zones.flatMap((zone) => zone.spots).find(({ row }) => row.path === here)
  const everything = { x: 0, y: 0, width, height }
  // On a phone, everything at once would be too small to read.
  const { board, world, view, events, zoom, middle, glideTo } = useView((window) => (window < 700 && next ? around(next) : everything))

  function add() {
    const { x, y } = middle()
    void saveNote({ id: crypto.randomUUID(), text: '', x: x - 100, y: y - 80, colour: 'green' })
  }

  return (
    <section data-full ref={board} {...events} aria-label="Board" className="dots relative h-[calc(100dvh-var(--header))] min-h-96 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing">
      <h1 className="sr-only">Learning map</h1>
      <div ref={world} className="absolute top-0 left-0 origin-top-left" style={{ width, height }}>
        {zones.map((zone) => <ZoneOnBoard key={zone.slug} zone={zone} />)}
        {notes.map((note) => <OwnNote key={note.id} note={note} view={view} />)}
        {next && (
          <div className="pointer-events-none absolute origin-top-left" style={{ left: next.x + NOTE.width - 30, top: next.y + NOTE.height - 26, scale: 'calc(1 / var(--zoom))' }}>
            <Pointer name="You are here" colour={CURSORS.You} />
          </div>
        )}
      </div>
      <div className="absolute inset-x-5 bottom-5 flex flex-wrap gap-2" onPointerDown={(e) => e.stopPropagation()}>
        <button className="btn size-10 px-0! text-lg" aria-label="Zoom in" onClick={() => zoom(1.5)}>+</button>
        <button className="btn size-10 px-0! text-lg" aria-label="Zoom out" onClick={() => zoom(1 / 1.5)}>−</button>
        <button className="btn" onClick={() => glideTo(everything)}>Show everything</button>
        {next && <button className="btn" onClick={() => glideTo(around(next))}>Where am I?</button>}
        <button className="btn-primary" onClick={add}>Add a note</button>
      </div>
    </section>
  )
}

function ZoneOnBoard({ zone }: { zone: Zone }) {
  const calm = useCalm()
  const { slug, title, colour, x, width, height, titles, spots, path } = zone
  // One line through all chapters, as if somebody had drawn it in one go.
  const way = path.map(({ x, y }, i) => {
    const before = path[i - 1]
    if (!before) return `M${x} ${y}`
    const middle = (before.y + y) / 2
    return before.y === y ? `L${x} ${y}` : `C${before.x} ${middle} ${x} ${middle} ${x} ${y}`
  }).join('')
  return (
    <section data-note={colour} aria-label={title}>
      <div className="absolute rounded-[40px] border-4 border-dashed border-edge/60" style={{ left: x, top: 0, width, height }} />
      <h2 className="title absolute text-[130px] leading-none whitespace-nowrap" style={{ left: x + 54, top: 58 }}><Link to={`/${slug}`} draggable={false} className="hover:text-accent">{title}</Link></h2>
      {way && (
        <svg aria-hidden className="pointer-events-none absolute top-0 left-0 overflow-visible" width="1" height="1">
          <motion.path d={way} fill="none" className="stroke-accent" strokeWidth="6" strokeLinecap="round" initial={calm ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3, ease: 'easeInOut', delay: 0.3 }} />
        </svg>
      )}
      {titles.map((t) => (
        <h3 key={t.y} className="hand absolute flex items-baseline gap-4 bg-canvas pr-4 text-[42px] leading-none whitespace-nowrap" style={{ left: t.x, top: t.y + 10 }}>{t.title}{t.about && <span className="text-[26px] text-muted">{t.about}</span>}</h3>
      ))}
      <ul>
        {spots.map(({ row, x, y }) => (
          <li key={row.slug} className="absolute" style={{ left: x, top: y, width: NOTE.width, height: NOTE.height }}>
            <Link to={row.path} draggable={false} className="note note-link size-full p-3.5!">
              <span className="line-clamp-3 text-[15px] leading-tight font-bold">{row.part && <span className="hand mr-1.5 text-2xl leading-none">{row.order}</span>}{row.title}</span>
              <span className={`mt-auto text-xs font-semibold ${row.due ? 'text-fail' : 'text-muted'}`}>{row.due || row.started || row.done ? row.label : row.minutes && `${row.minutes} min`}</span>
              {row.done && !row.due && <Tick className="absolute right-1.5 bottom-1.5 size-9 text-pass" />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
