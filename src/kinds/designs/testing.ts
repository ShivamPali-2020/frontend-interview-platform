import { expect, test } from 'vitest'
import { startOf, type AnySettings, type AnySimulation, type Knobs, type Settings, type Simulation } from './simulation'

/** Every moment of a run, in 300 steps. */
const moments = (end: number) => Array.from({ length: 301 }, (_, i) => (i === 300 ? end : (end * i) / 300))

/** The knobs as they stand at the start, with some of them turned. */
export const runWith = <K extends Knobs, R extends { end: number }>({ knobs, run }: Simulation<K, R>, turned: Partial<Settings<K>> = {}) => run({ ...startOf(knobs), ...turned } as Settings<K>)

/** For `simulate.test.ts`: settings that reach each goal. Nobody gets one without turning a knob. */
export function proves<K extends Knobs, R extends { end: number }>(simulation: Simulation<K, R>, proofs: Record<string, Partial<Settings<K>>>) {
  const { goals, knobs, run } = simulation as unknown as AnySimulation
  const reached = (name: string, turned: object = {}) => {
    const settings = { ...startOf(knobs), ...turned } as AnySettings
    const it = run(settings)
    return moments(it.end).some((t) => goals[name]!.reached(it, t, settings))
  }
  test.each(Object.keys(goals))('the goal "%s" needs your help, and can be reached', (name) => {
    expect(reached(name), 'at the start').toBe(false)
    expect(proofs[name], 'a proof').toBeTruthy()
    expect(reached(name, proofs[name]), 'with the proof').toBe(true)
  })
}
