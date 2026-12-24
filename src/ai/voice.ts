import { useEffect, useRef, useState } from 'react'

// TypeScript only knows the events, because not every browser can listen.
type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  abort: () => void
  onresult: (event: SpeechRecognitionEvent) => void
  onerror: (event: SpeechRecognitionErrorEvent) => void
  onend: () => void
}
type Maker = new () => Recognition
const browser = globalThis as { SpeechRecognition?: Maker; webkitSpeechRecognition?: Maker }
const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
export const canListen = Recognition !== undefined

type Heard = { isFinal: boolean; 0?: { transcript: string } }

/** Builds the text of an answer from what the browser hears. */
export function writeDown(before: string) {
  let kept = before
  let skip = 0
  let done = ''
  let open = ''
  const text = () => `${kept} ${done.slice(skip)} ${open}`.replace(/\s+/g, ' ').trim()
  return {
    hear(results: Heard[]) {
      const join = (final: boolean) => results.filter((r) => r.isFinal === final).map((r) => r[0]?.transcript).join(' ')
      const next = join(false)
      // Chrome sometimes starts a new phrase and drops the unfinished one before it.
      if (join(true) === done && open.length > 20 && next.length < open.length / 2) {
        kept = text()
        skip = done.length
      }
      done = join(true)
      open = next
      return text()
    },
    /** A new session starts with an empty list of results. */
    restart() {
      kept = text()
      skip = 0
      done = open = ''
    },
  }
}

const PROBLEMS: Record<string, string> = {
  'not-allowed': 'The microphone is blocked. Allow it next to the address bar, or type your answer.',
  'audio-capture': 'No microphone was found. You can type your answer.',
  network: 'Speech recognition needs the internet. You can type your answer.',
}

/** Writes down what you say. `onText` receives the whole answer, with the text you started from. */
export function useMic(lang: string, onText: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [problem, setProblem] = useState('')
  const current = useRef<Recognition>(undefined)

  function stop() {
    const mic = current.current
    // Events that still arrive no longer count.
    current.current = undefined
    mic?.abort()
    setListening(false)
  }
  useEffect(() => stop, [])

  function start(text = '') {
    if (!Recognition) return
    stop()
    const mic = (current.current = new Recognition())
    const paper = writeDown(text)
    Object.assign(mic, { lang, continuous: true, interimResults: true })
    mic.onresult = ({ results }) => {
      if (current.current === mic) onText(paper.hear(Array.from(results)))
    }
    mic.onerror = ({ error }) => {
      // Silence is fine. People think before they answer.
      if (current.current !== mic || error === 'no-speech' || error === 'aborted') return
      stop()
      setProblem(PROBLEMS[error] ?? `Speech recognition stopped (${error}). You can type your answer.`)
    }
    mic.onend = () => {
      if (current.current !== mic) return
      // Chrome ends every session after a while. Go on until you say stop.
      paper.restart()
      mic.start()
    }
    setProblem('')
    setListening(true)
    mic.start()
  }
  return { listening, problem, start, stop }
}

/** The part of a growing text that ends with a complete sentence. */
export const completeSentences = (text: string) => text.match(/^[\s\S]*[.?!](?=\s)/)?.[0] ?? ''

/** Reads a text out loud while it is still being written. `onEnd` runs when everything has been said. */
export function useSpeaker(voice: string | undefined, onEnd: () => void) {
  const [speaking, setSpeaking] = useState(false)
  // Chrome forgets the end of a sentence if nothing holds on to it.
  const speech = useRef({ said: 0, waiting: new Set<SpeechSynthesisUtterance>(), complete: false })
  const latest = useRef(onEnd)
  useEffect(() => {
    latest.current = onEnd
  })

  /** Call it again whenever the text grows. */
  function say(text: string, complete: boolean) {
    const now = speech.current
    const ready = complete ? text : completeSentences(text)
    const sentence = ready.slice(now.said).replace(/[*`_#]/g, '').trim()
    now.said = Math.max(now.said, ready.length)
    now.complete = complete
    const finish = () => {
      if (now !== speech.current || now.waiting.size || !now.complete) return
      setSpeaking(false)
      latest.current()
    }
    if (!sentence) return finish()
    const utterance = new SpeechSynthesisUtterance(sentence)
    utterance.voice = speechSynthesis.getVoices().find((v) => v.name === voice) ?? null
    utterance.onend = utterance.onerror = () => {
      now.waiting.delete(utterance)
      finish()
    }
    now.waiting.add(utterance)
    setSpeaking(true)
    speechSynthesis.speak(utterance)
  }

  /** Silence, also between two texts. `onEnd` does not run. */
  function hush() {
    speech.current = { said: 0, waiting: new Set(), complete: false }
    speechSynthesis.cancel()
    setSpeaking(false)
  }
  useEffect(() => hush, [])

  return { speaking, say, hush }
}

// macOS lists singing bells and robots next to its real voices.
const JOKES = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox)/

/** The English voices of this computer. The list arrives a moment after the page. */
export function useVoices() {
  const list = () => speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en') && !JOKES.test(v.name))
  const [voices, setVoices] = useState(list)
  useEffect(() => {
    const update = () => setVoices(list())
    update()
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])
  return voices
}
