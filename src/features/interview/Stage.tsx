import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Icon, type ICONS } from '@/design/Icon'
import type { Colour } from '@/lib/registry'
import { Face } from './Face'
import type { Name } from './people'

/** What an interviewer does at the moment. The face shows it, and the words say it. */
export type State = 'resting' | 'thinking' | 'speaking' | 'listening' | 'looking' | 'nodding'
const SAYS: Record<State, string> = { resting: '', thinking: 'is thinking', speaking: 'is speaking', listening: 'is listening', looking: 'is looking', nodding: 'nods' }

type CallerProps = { person: { name: string; face: Name; colour: Colour }; state: State; /** A new number starts a new nod. */ beat?: number; className?: string; children?: ReactNode }

/** The picture of the interviewer on a call. */
export const Caller = ({ person: { name, face, colour }, state, beat, className = '', children }: CallerProps) => (
  <div data-note={colour} data-state={state} className={`relative overflow-hidden rounded-2xl border-[1.5px] border-edge bg-note transition-shadow duration-300 data-[state=speaking]:shadow-[0_0_0_3px_var(--color-interviewer)] ${className}`}>
    <Face key={state === 'nodding' ? beat : undefined} name={face} className="absolute inset-x-0 bottom-0 mx-auto h-full" />
    <Tag>{name} <span role="status" className="font-semibold text-muted max-lg:sr-only">{SAYS[state]}</span></Tag>
    {children}
  </div>
)

/** You, if you like. The picture never leaves this page. */
export function Mirror({ name = 'You', stream, hears, className = '' }: { name?: string; stream?: MediaStream; /** The microphone is on. */ hears: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (video.current) video.current.srcObject = stream ?? null
  }, [stream])
  return (
    <div data-state={hears ? 'heard' : undefined} className={`relative grid place-items-center overflow-hidden rounded-2xl border-[1.5px] border-edge bg-raised transition-shadow duration-300 data-[state=heard]:shadow-[0_0_0_3px_var(--color-accent)] ${className}`}>
      {stream ? <video ref={video} autoPlay muted playsInline aria-label="Your camera" className="absolute inset-0 size-full -scale-x-100 object-cover" /> : <span aria-hidden className="text-faint"><Icon name="person" className="size-10" /></span>}
      <Tag>{name}{hears && <Waves />}</Tag>
    </div>
  )
}

const Tag = ({ children }: { children: ReactNode }) => <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full border-[1.5px] border-edge bg-panel px-2 py-px text-xs font-bold text-ink max-sm:bottom-1 max-sm:left-1 max-sm:px-1.5 max-sm:text-[0.65rem]">{children}</span>

const Waves = () => <span aria-hidden className="flex h-2.5 items-center gap-0.5 text-accent">{[0, 1, 2].map((i) => <span key={i} className="h-full w-0.5 animate-[wave_0.9s_ease-in-out_infinite] rounded-full bg-current" style={{ animationDelay: `${i * 0.16}s` }} />)}</span>

type RoundProps = ComponentProps<'button'> & { label: string; icon: keyof typeof ICONS }

/** A round button, as below every video call. `aria-pressed` fills it. */
export const Round = ({ label, icon, className = '', ...button }: RoundProps) => (
  <button
    aria-label={label}
    title={label}
    className={`grid size-10 shrink-0 place-items-center rounded-full border-[1.5px] border-edge bg-panel transition-[translate,background-color,color] duration-200 active:translate-y-px not-aria-pressed:enabled:hover:bg-raised disabled:opacity-40 aria-pressed:bg-ink aria-pressed:text-canvas aria-pressed:hover:opacity-85 ${className}`}
    {...button}
  >
    <Icon name={icon} />
  </button>
)

const PROBLEMS: Record<string, string> = {
  NotAllowedError: 'The camera is blocked. Allow it next to the address bar, if you like. The call works without it.',
  NotFoundError: 'No camera was found. The call works without it.',
}

/** Your own camera. It starts only when you ask for it. Nothing is recorded, and no AI sees it. */
export function useCamera(on = false) {
  const [stream, setStream] = useState<MediaStream>()
  const [problem, setProblem] = useState('')
  const current = useRef<MediaStream>(undefined)

  function stop() {
    for (const track of current.current?.getTracks() ?? []) track.stop()
    current.current = undefined
    setStream(undefined)
  }
  async function start() {
    setProblem('')
    try {
      const next = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } })
      stop()
      current.current = next
      setStream(next)
    } catch (error) {
      setProblem(PROBLEMS[(error as Error).name] ?? 'The camera did not start. The call works without it.')
    }
  }
  useEffect(() => {
    // React mounts twice in development, and one start is enough.
    const timer = on ? setTimeout(start) : undefined
    return () => {
      clearTimeout(timer)
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { stream, problem, turn: () => (stream ? stop() : void start()) }
}
