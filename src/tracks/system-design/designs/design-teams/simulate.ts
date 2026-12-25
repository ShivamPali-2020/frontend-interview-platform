import { luck, simulation, type StageProps } from '@/kinds/designs/simulation'

/** Working hours. The week has five days with eight of them, and the nights are left out. */
export const WEEK = 40
/** Visitors in one hour. */
export const VISITORS = 10_000
/** Every team finishes a change in four hours. One of ten is broken, and then it needs four more. */
const [WORK, BROKEN] = [4, 0.1]
/** A common release needs half an hour for each team, until everybody has tested and agreed. */
const AGREE = 0.5
/** One of five visitors runs into the mistake. After 20 reports, and a quarter of an hour, the release is withdrawn. */
const [HIT, REPORTS, NOTICE] = [0.2, 20, 0.25]
/** kB, zipped. React with react-dom is measured, the rest is invented. */
export const [REACT, FRAME, PART] = [67, 30, 15]

type Settings = { teams: number; build: 'one' | 'own'; shared: boolean; walls: boolean; first: number; wait: number }
/** One change, or in a common release all that are ready. Since `asked`, the teams test it. It starts with some visitors, and is for everybody from `full` on, or gone at `out`. */
export type Release = { teams: number[]; count: number; asked: number; start: number; full: number; out: number; isBroken: boolean }

/** So many hours pass until a broken release is withdrawn. */
function hoursUntilOut(first: number, wait: number) {
  const [some, all] = [VISITORS * first * HIT, VISITORS * HIT]
  const seen = Math.min(REPORTS, some * wait)
  return seen / some + (REPORTS - seen) / all + NOTICE
}

function week({ teams, build, first: percent, wait }: Settings) {
  const chance = luck(teams + 30)
  const first = percent / 100
  const patience = first < 1 ? wait : 0
  const out = hoursUntilOut(first, patience)
  const releases: Release[] = []
  const go = (who: number[], count: number, asked: number, isBroken: boolean, start = asked) => {
    const release = { teams: who, count, asked, start, full: start + patience, out: isBroken ? start + out : Infinity, isBroken }
    releases.push(release)
    return isBroken ? release.out : release.full
  }

  /** What each team has finished, one after the other. They do not begin at the same moment. */
  const changes = Array.from({ length: teams }, (_, team) =>
    Array.from({ length: WEEK / WORK }, (_, i) => ({ team, ready: WORK * (i + 0.4 + (0.6 * (team + 1)) / teams), isBroken: chance() < BROKEN }))).flat().toSorted((a, b) => a.ready - b.ready)

  if (build === 'own') {
    const free = Array<number>(teams).fill(0)
    for (const { team, ready, isBroken } of changes) free[team] = go([team], 1, Math.max(ready, free[team]!), isBroken)
  } else {
    let waiting: typeof changes = []
    let [next, now] = [0, 0]
    while (now < WEEK) {
      while (changes[next] && changes[next]!.ready <= now) waiting.push(changes[next++]!)
      if (!waiting.length) {
        now = changes[next]?.ready ?? WEEK
        continue
      }
      const isBroken = waiting.some((change) => change.isBroken)
      now = go([...new Set(waiting.map(({ team }) => team))].toSorted((a, b) => a - b), waiting.length, now, isBroken, now + AGREE * teams)
      // The whole release is gone, also the good changes in it. Until the next one, the mistake is repaired.
      waiting = isBroken ? waiting.map((change) => ({ ...change, isBroken: false })) : []
    }
  }
  return { releases: releases.filter(({ asked }) => asked < WEEK), teams, first, end: WEEK }
}

export type Run = ReturnType<typeof week>
/** The part of the visitors that gets a release at `t`, from 0 to 1. */
export const shareOf = ({ start, full, out }: Release, first: number, t: number) => (t < start || t >= out ? 0 : t < full ? first : 1)
/** So many people have run into a mistake. */
export const hurtAt = ({ releases, first }: Run, t: number) =>
  releases.filter(({ isBroken, start }) => isBroken && start < t).reduce((sum, { start, full, out }) => {
    const end = Math.min(t, out)
    return sum + VISITORS * (first * (Math.min(end, full) - start) + Math.max(0, end - full))
  }, 0)
export const liveAt = ({ releases }: Run, t: number) => releases.filter(({ full, isBroken }) => !isBroken && full <= t).reduce((sum, { count }) => sum + count, 0)
export const copiesOfReact = ({ teams, build, shared }: Pick<Settings, 'teams' | 'build' | 'shared'>) => (build === 'own' && !shared ? teams : 1)
/** What everybody has to load before the page works. */
const weightOf = (settings: Settings) => FRAME + settings.teams * PART + REACT * copiesOfReact(settings)

const number = (n: number) => Math.round(n).toLocaleString('en')
const isFast = (run: Run, t: number, settings: Settings) => settings.teams === 12 && liveAt(run, t) >= 85 && weightOf(settings) < 300

const it = simulation({
  knobs: {
    teams: { label: 'Teams on this page', value: 1, from: 1, to: 12 },
    build: { label: 'They bring their changes', value: 'one', options: { one: 'all together', own: 'each team alone' } },
    shared: { label: 'All use the same copy of React', value: false },
    walls: { label: 'A wall around each part', value: false },
    first: { label: 'At first, a change is for', value: 100, from: 1, to: 100, show: (n) => (n === 100 ? 'everybody' : `${n} of 100 people`) },
    wait: { label: 'And for everybody after', value: 1, from: 1, to: 12, show: (n) => (n === 1 ? '1 hour' : `${n} hours`) },
  },
  // The weight belongs to the run, because a meter sees only that.
  run: (settings) => ({ ...week(settings), weight: weightOf(settings), walls: settings.walls }),
  pace: 2.5,
  clock: (t) => `${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][Math.min(4, Math.floor(t / 8))]}, ${9 + Math.floor(t < WEEK ? t % 8 : 8)}:${String(Math.floor((t * 60) % 60)).padStart(2, '0')}`,
  meters: [
    { label: 'Changes that everybody has', at: liveAt, show: number },
    { label: 'Loaded at the start', at: ({ weight }) => weight, show: (n) => `${number(n)} kB`, limit: { over: 300, what: 'Everybody waits for that, also people who only want to pay.' } },
    { label: 'Saw no page at all', at: (run, t) => (run.walls ? 0 : hurtAt(run, t)), show: number, limit: { over: 0.5, what: 'One mistake of one team, and nobody can buy anything.' } },
    { label: 'Missed one part', at: (run, t) => (run.walls ? hurtAt(run, t) : 0), show: number },
  ],
  goals: {
    crash: {
      task: 'In one week, 10,000 people see no page at all.',
      why: 'The more changes are in one release, the more likely one of them is broken. And in one build without walls, the mistake of one team is the mistake of all.',
      reached: (run, t) => !run.walls && hurtAt(run, t) >= 10_000,
    },
    fast: {
      task: 'Twelve teams bring at least 85 changes to everybody in one week, and the page stays below 300 kB.',
      why: 'If all have to agree, the slowest question decides the speed. Alone, each team is fast. But then twelve teams also bring twelve copies of React, unless they agree on this one thing.',
      reached: (run, t, settings) => isFast(run, t, settings),
    },
    calm: {
      task: 'The same again. Nobody loses the whole page, and fewer than 4,000 of 400,000 people ever miss a part.',
      why: 'A small first step makes a mistake small. But too few people do not find it quickly, and if you do not wait long enough, it reaches everybody before anybody has noticed it. If you wait too long, the changes queue up.',
      reached: (run, t, settings) => t >= run.end && isFast(run, t, settings) && run.walls && hurtAt(run, t) < 4000,
    },
  },
  moments: ({ releases }) => {
    const broken = releases.find(({ isBroken }) => isBroken)
    return broken ? [{ at: broken.start, name: 'the first mistake' }] : []
  },
  model: 'React is measured, all other numbers are invented: a change every four hours, one of ten is broken, 10,000 visitors an hour. The nights are left out. In real life, mistakes also hide in what two teams do together, and no first step finds all of them.',
})
export default it
export type Props = StageProps<typeof it>
