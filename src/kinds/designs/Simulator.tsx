import { useAnimationFrame } from 'motion/react'
import { useEffect, useId, useMemo, useState, type ComponentProps, type CSSProperties } from 'react'
import { Note, Tick, tiltOf } from '@/design/board'
import { useCalm } from '@/design/look'
import { Pills } from '@/design/Pills'
import { startOf, type AnyRun, type AnySettings, type AnySimulation, type AnyStage, type Knob, type Meter } from './simulation'

type SimulatorProps = { simulation: AnySimulation; Stage: AnyStage; /** Goals that you have reached before. */ reached: string[]; onReach: (goals: string[], all: boolean) => void }

/** Turn the knobs, watch what happens, and try to reach the goals. */
export function Simulator({ simulation, Stage, reached, onReach }: SimulatorProps) {
  const { knobs, pace, clock, meters, goals, model } = simulation
  const calm = useCalm()
  const [settings, setSettings] = useState(() => startOf(knobs))
  const run = useMemo(() => simulation.run(settings), [simulation, settings])
  // The run before you took hold of a knob, to compare with.
  const [before, setBefore] = useState<AnyRun>()
  // At the end, it stays there, even if another setting makes the run longer.
  const [time, setTime] = useState(calm ? Infinity : 0)
  const [playing, setPlaying] = useState(!calm)
  const [speed, setSpeed] = useState(1)
  const [won, setWon] = useState(reached)
  const t = Math.min(time, run.end)
  const over = t === run.end
  const moments = useMemo(() => simulation.moments?.(run) ?? [], [simulation, run])
  // Names that would stand on top of each other are left out.
  const names = moments.filter(({ at }, i) => !i || at - moments[i - 1]!.at > run.end * 0.11)

  useAnimationFrame((_, delta) => {
    if (!playing) return
    // After a while in the background, it goes on where it was.
    const next = t + (Math.min(delta, 60) / 1000) * pace * speed
    setTime(next < run.end ? next : Infinity)
    if (next >= run.end) setPlaying(false)
  })

  const fresh = Object.keys(goals).filter((name) => !won.includes(name) && goals[name]!.reached(run, t, settings)).join()
  useEffect(() => {
    if (!fresh) return
    const all = [...won, ...fresh.split(',')]
    setWon(all)
    onReach(all, Object.keys(goals).every((name) => all.includes(name)))
    // This is the moment. Look at it.
    setPlaying(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh])

  function turn(name: string, value: AnySettings[string]) {
    setSettings({ ...settings, [name]: value })
  }
  function go(to: number) {
    setPlaying(false)
    setTime(to < run.end ? to : Infinity)
  }
  function play() {
    if (calm) return go(over ? 0 : (moments.find(({ at }) => at > t)?.at ?? run.end))
    if (over) setTime(0)
    setPlaying(!playing)
  }

  return (
    // On a phone, the stage stays in view while you turn the knobs.
    <div data-full className="workspace pt-1 max-lg:flex max-lg:flex-col lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-label="Simulator" className="flex min-h-0 min-w-0 flex-col gap-3 max-lg:contents">
        <div className="z-10 flex min-h-0 flex-1 flex-col gap-2 max-lg:sticky max-lg:top-[calc(var(--header)-1rem)] max-lg:-mt-4 max-lg:bg-canvas max-lg:pt-4 max-lg:pb-2">
          <div className="sheet relative min-h-0 flex-1 overflow-hidden">
            <svg viewBox="0 0 600 400" role="img" aria-label={`The system after ${clock(t)}`} className="mx-auto block size-full max-lg:aspect-3/2 lg:absolute lg:inset-0">
              <Stage run={run} t={t} settings={settings} />
            </svg>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-primary w-24" onClick={play}>{calm ? (over ? 'Back' : 'Go on') : playing ? 'Pause' : over ? 'Again' : 'Play'}</button>
            <div className="relative min-w-0 flex-1 pt-4">
              {names.map(({ at, name }) => (
                <button key={name} onClick={() => go(at)} className={`hand absolute top-0 -translate-x-1/2 text-base leading-none whitespace-nowrap max-sm:hidden ${at <= t ? 'text-accent' : 'text-muted'} hover:text-ink`} style={{ left: `${(at / run.end) * 100}%` }}>{name}</button>
              ))}
              <Slider aria-label="Time" aria-valuetext={clock(t)} min={0} max={run.end} step={run.end / 400} value={t} onChange={(e) => go(Number(e.target.value))} />
            </div>
            <output className="hand w-20 text-right text-2xl leading-none whitespace-nowrap tabular-nums">{clock(t)}</output>
            {!calm && <Pills label="Speed" options={[0.5, 1, 2, 4]} value={speed} onChange={setSpeed} show={(n) => (n === 0.5 ? '½×' : `${n}×`)} className="max-sm:hidden" />}
          </div>
        </div>
        <ol aria-label="Goals" className="grid shrink-0 gap-3 sm:grid-cols-3" aria-live="polite">
          {Object.entries(goals).map(([name, { task, why }], i) => (
            <li key={name} className="grid">
              <Note tilt={tiltOf(name) / 2} index={i} className="p-4! text-sm">
                <p className="pr-7 font-bold"><span className="hand mr-1.5 text-xl leading-none">{i + 1}</span>{task}</p>
                {won.includes(name) && <><p className="rise mt-1.5 leading-snug">{why}</p><Tick className="absolute top-2.5 right-3 size-8 text-pass" /></>}
              </Note>
            </li>
          ))}
        </ol>
      </section>

      <aside className="min-h-0 min-w-0 space-y-4 overscroll-contain lg:overflow-y-auto">
        <section aria-label="Knobs" className="sheet space-y-4 px-5 py-4" onPointerDownCapture={() => setBefore(run)} onKeyDownCapture={() => setBefore(run)}>
          <div className="flex items-baseline justify-between"><h2 className="hand text-2xl leading-none text-accent">Turn the knobs</h2><button className="text-sm font-semibold text-muted hover:text-ink" onClick={() => setSettings(startOf(knobs))}>Reset</button></div>
          {Object.entries(knobs).map(([name, knob]) => <KnobField key={name} knob={knob} value={settings[name]!} onChange={(value) => turn(name, value)} />)}
        </section>
        <section aria-label="Measurements" className="sheet divide-y-[1.5px] divide-line px-5">
          {meters.map((meter) => <Measure key={meter.label} meter={meter} run={run} before={before} t={t} />)}
        </section>
        <p className="px-2 text-sm text-pretty text-muted">{model}{before && ' The dashed line is your setting before.'}</p>
      </aside>
    </div>
  )
}

type SliderProps = ComponentProps<'input'> & { min: number; max: number; value: number }
const Slider = ({ min, max, value, ...more }: SliderProps) => (
  <input type="range" className="slider block w-full" min={min} max={max} value={value} style={{ '--at': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} {...more} />
)

function KnobField({ knob, value, onChange }: { knob: Knob; value: AnySettings[string]; onChange: (value: AnySettings[string]) => void }) {
  const id = useId()
  if ('options' in knob) {
    return (
      <div>
        <p className="mb-1.5 text-sm font-semibold">{knob.label}</p>
        <Pills label={knob.label} options={Object.keys(knob.options)} value={value as string} onChange={onChange} show={(option) => knob.options[option]!} className="-ml-1 flex-wrap" />
      </div>
    )
  }
  if ('from' in knob) {
    const { from, to, step = 1, show = String } = knob
    return (
      <div>
        <p className="flex items-baseline justify-between gap-3 text-sm"><label htmlFor={id} className="font-semibold">{knob.label}</label><output htmlFor={id} className="hand text-xl leading-none">{show(value as number)}</output></p>
        <Slider id={id} aria-valuetext={show(value as number)} min={from} max={to} step={step} value={value as number} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    )
  }
  return (
    <button role="switch" aria-checked={value as boolean} onClick={() => onChange(!value)} className="group flex w-full items-center justify-between gap-3 text-left text-sm font-semibold">
      {knob.label}
      <span aria-hidden className="h-6.5 w-11 shrink-0 rounded-full border-[1.5px] border-edge bg-raised p-0.5 transition-colors group-aria-checked:bg-note"><span className="block size-5 rounded-full border-[1.5px] border-edge bg-panel transition-transform duration-300 ease-spring group-aria-checked:translate-x-4.5 group-aria-checked:bg-pen" /></span>
    </button>
  )
}

const POINTS = 80

/** A number at this moment, and its line over the whole run. */
function Measure({ meter: { label, at, show = String, limit }, run, before, t }: { meter: Meter<AnyRun>; run: AnyRun; before?: AnyRun; t: number }) {
  const valuesOf = (of: AnyRun) => Array.from({ length: POINTS + 1 }, (_, i) => at(of, (of.end * i) / POINTS))
  const now = useMemo(() => valuesOf(run), [run, at]) // eslint-disable-line react-hooks/exhaustive-deps
  const old = useMemo(() => before && valuesOf(before), [before, at]) // eslint-disable-line react-hooks/exhaustive-deps
  const value = at(run, t)
  const over = !!limit && value > limit.over

  const top = Math.max(...now, ...(old ?? []), limit ? limit.over * 1.2 : 0) || 1
  const x = (time: number) => (time / run.end) * 100
  const y = (value: number) => 31 - (value / top) * 29
  const line = (values: number[], end: number) => values.map((value, i) => `${i ? 'L' : 'M'}${x((end * i) / POINTS)} ${y(value)}`).join('')
  const seen = line(now.slice(0, Math.floor((t / run.end) * POINTS) + 1), run.end)
  return (
    <div className="py-3">
      <p className="flex items-baseline justify-between gap-3 text-sm"><span className="font-semibold">{label}</span><span className={`title text-xl tabular-nums ${over ? 'text-fail' : ''}`}>{show(value)}</span></p>
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden className="mt-1 h-9 w-full" fill="none" strokeWidth="1.5">
        <path d={`${seen}L${x(t)} ${y(value)}V32H0Z`} className="fill-accent" opacity="0.16" />
        <g className="*:[vector-effect:non-scaling-stroke]">
          {old && <path d={line(old, before!.end)} className="stroke-faint" strokeDasharray="4 4" />}
          <path d={line(now, run.end)} className="stroke-accent" strokeWidth="2" opacity="0.35" />
          <path d={seen} className="stroke-accent" strokeWidth="2" />
          <path d={`M${x(t)} 0V32`} className="stroke-accent" />
          {limit && <path d={`M0 ${y(limit.over)}H100`} className="stroke-fail" strokeDasharray="2 4" />}
        </g>
      </svg>
      {over && <p className="text-sm font-semibold text-fail">{limit.what}</p>}
    </div>
  )
}
