import { useEffect, useRef, useState } from 'react'
import { account, refresh, type Account } from '@/lib/account'
import { AiError, nameOf, providers, TASKS, type Provider, type Question, type Service } from './config'

/** The libraries of the services. They are large, so they wait until somebody asks. */
const load = () => import('./services')

export type Connection = 'ready' | AiError
/** Whether a service accepts your key. It costs nothing. */
export const connection = async (provider: Provider): Promise<Connection> => (await load()).check(provider).then(() => 'ready' as const, (error: AiError) => error)
/** The same for all of them, one after the other as they answer. */
export async function check(onResult: (provider: Provider, connection: Connection) => void) {
  const { services } = await refresh()
  await Promise.all(providers.map(async (provider) => {
    onResult(provider, services.includes(provider) ? await connection(provider) : new AiError(`${nameOf(provider)} is not connected yet.`, provider))
  }))
}

/** Who answers: your AI. If you have none, this site pays for one short interview, and for a few short answers a day. */
export const serviceFor = ({ call, task }: Pick<Question, 'call' | 'task'>, { person, services, free }: Pick<Account, 'person' | 'services' | 'free'>): Service | undefined =>
  services[0] ?? (call ? 'call' : person && free && TASKS[task].free ? 'free' : undefined)

/** Sends one question. `onText` receives everything written so far. */
export async function ask(question: Question, onText?: (text: string) => void, signal = new AbortController().signal) {
  // The second time, it looks again, because you may have connected something meanwhile.
  const service = serviceFor(question, await account()) ?? serviceFor(question, await refresh())
  if (!service) {
    const { person, free } = await account()
    throw new AiError(person && free === 0 && TASKS[question.task].free ? 'Your free answers for today are used up.' : 'No AI is connected yet.', providers[0])
  }
  const { answer } = await load()
  let text = ''
  try {
    return await answer(service, question, (more) => onText?.((text += more)), signal)
  } finally {
    if (service === 'free') void refresh()
  }
}

/** One question at a time, with its state. Leaving the page stops the answer, and with it the cost. */
export function useAsk() {
  const [state, setState] = useState<{ text: string; busy: boolean; error?: AiError }>({ text: '', busy: false })
  const running = useRef<AbortController>(undefined)
  useEffect(() => () => running.current?.abort(), [])

  /** Resolves to nothing if the answer failed or was stopped. */
  async function run(question: Question, onText?: (text: string) => void) {
    running.current?.abort()
    const { signal } = (running.current = new AbortController())
    setState({ text: '', busy: true })
    try {
      const answer = await ask(question, (text) => {
        setState({ text, busy: true })
        onText?.(text)
      }, signal)
      setState({ text: answer.text, busy: false })
      return answer
    } catch (error) {
      if (!signal.aborted) setState({ text: '', busy: false, error: error as AiError })
    }
  }

  function stop() {
    running.current?.abort()
    setState({ text: '', busy: false })
  }
  return { ...state, run, stop }
}
