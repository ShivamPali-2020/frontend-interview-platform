import type { ComponentType } from 'react'

/** Something that you can turn: a number, one of a few options, or on and off. `value` is where it stands at the start. */
type Range = { label: string; value: number; from: number; to: number; step?: number; show?: (value: number) => string }
type Choice = { label: string; value: string; options: Record<string, string> }
type Switch = { label: string; value: boolean }
export type Knob = Range | Choice | Switch
export type Knobs = Record<string, Knob>
export type Settings<K> = { [Name in keyof K]: K[Name] extends { options: infer Options } ? keyof Options : K[Name] extends { value: boolean } ? boolean : number }

/** A number that you can watch. Above its `limit` something breaks, and `what` says what. */
export type Meter<R> = { label: string; at: (run: R, t: number) => number; show?: (value: number) => string; limit?: { over: number; what: string } }

/** Something to try. `task` does not say how, and `why` explains it afterwards. */
export type Goal<S, R> = { task: string; why: string; reached: (run: R, t: number, settings: S) => boolean }

/**
 * A small model of a system. It works out a whole run at once, from the first moment to `end`, in a unit of its own.
 * So one can move freely through its time, compare two settings, and test it like any other function.
 */
export type Simulation<K extends Knobs, R extends { end: number }> = {
  knobs: K
  /** The same settings always give the same run. For chance, use `luck`. */
  run: (settings: Settings<K>) => R
  /** How much of its time passes in one second of yours. */
  pace: number
  /** The time as people say it. */
  clock: (t: number) => string
  meters: Meter<R>[]
  goals: Record<string, Goal<Settings<K>, R>>
  /** Moments worth a look, in their order. You can jump to them. */
  moments?: (run: R) => { at: number; name: string }[]
  /** What the model assumes and leaves out. */
  model: string
}

/** Finds out the types. */
export const simulation = <const K extends Knobs, R extends { end: number }>(it: Simulation<K, R>) => it

/** Draws one moment of a run on 600 by 400, with the parts from `design/stage.tsx`. */
export type StageProps<S> = S extends Simulation<infer K, infer R> ? { run: R; t: number; settings: Settings<K> } : never

// The frame around all simulators does not know their types.
export type AnyRun = { end: number }
export type AnySettings = Record<string, number | string | boolean>
export type AnySimulation = Omit<Simulation<Knobs, AnyRun>, 'run' | 'goals'> & { run: (settings: AnySettings) => AnyRun; goals: Record<string, Goal<AnySettings, AnyRun>> }
export type AnyStage = ComponentType<{ run: AnyRun; t: number; settings: AnySettings }>

export const startOf = (knobs: Knobs): AnySettings => Object.fromEntries(Object.entries(knobs).map(([name, { value }]) => [name, value]))

// For the models

/** Numbers from 0 to 1 that look like chance. The same seed gives the same ones. */
export function luck(seed = 1) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let next = Math.imul(state ^ (state >>> 15), 1 | state)
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

/** What has happened until `t`. */
export const until = <T extends { at: number }>(events: T[], t: number) => events.filter((event) => event.at <= t)
/** The last thing that has happened until `t`. */
export const latest = <T extends { at: number }>(events: T[], t: number) => events.findLast((event) => event.at <= t)
