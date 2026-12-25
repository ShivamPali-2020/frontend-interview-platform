import { tracks, type Colour } from '@/lib/registry'
import { sectionsOf } from '@/lib/sections'
import type { Row } from '@/lib/useProgress'

export const NOTE = { width: 180, height: 124 }
const GAP = 34
const PAD = 60
const TITLE = 70
const HEAD = 250
const STEP = { x: NOTE.width + GAP, y: NOTE.height + GAP }

export type Spot = { row: Row; x: number; y: number }
export type Zone = {
  slug: string
  title: string
  colour: Colour
  x: number
  width: number
  height: number
  titles: { title: string; about?: string; x: number; y: number }[]
  spots: Spot[]
  /** The way through the chapters. */
  path: { x: number; y: number }[]
}

/** Puts these exercises on the board: one zone for each track, side by side. Chapters run to and fro, like the fields of a board game. */
export function layOut(rows: Row[]) {
  let x = 0
  // A topic without exercises has no place yet.
  const zones = Object.entries(tracks).filter(([slug]) => rows.some((row) => row.track === slug)).map(([slug, { title, colour }]): Zone => {
    const sections = sectionsOf(slug, rows)
    const count = rows.filter((row) => row.track === slug).length
    const columns = Math.max(4, Math.min(8, Math.ceil(Math.sqrt(count * 1.4))))
    const titles: Zone['titles'] = []
    const spots: Spot[] = []
    let y = HEAD
    let lines = 0
    for (const { title, groups } of sections) {
      for (const group of groups) {
        titles.push({ title: group.title ?? title, about: group.about, x: x + PAD, y })
        y += TITLE
        for (let i = 0; i < group.rows.length; i += columns) {
          const back = !!group.rows[0]!.part && lines++ % 2 === 1
          const line = group.rows.slice(i, i + columns)
          line.forEach((row, column) => spots.push({ row, x: x + PAD + (back ? line.length - 1 - column : column) * STEP.x, y }))
          y += STEP.y
        }
        y += GAP
      }
    }
    const zone = { slug, title, colour, x, width: columns * STEP.x - GAP + 2 * PAD, height: y + PAD - GAP, titles, spots, path: spots.filter(({ row }) => row.part).map((spot) => ({ x: spot.x + NOTE.width / 2, y: spot.y + NOTE.height / 2 })) }
    x += zone.width + 140
    return zone
  })
  return { zones, width: x - 140, height: Math.max(...zones.map((zone) => zone.height)) }
}
