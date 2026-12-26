import { useEffect, useState, type SubmitEvent } from 'react'
import { useAccount } from '@/lib/account'
import { api } from '@/lib/api'
import { getSetting, saveLetter, saveSetting } from '@/lib/db'
import { PLATES, rest, type Plate } from './support'
import { Things } from './Things'

type NameTagProps = { plates: Plate[]; onSent: () => void; onBack: () => void }

/** The last step: what you gave stands on a shelf, and you write your name on its label. */
export function NameTag({ plates, onSent, onBack }: NameTagProps) {
  const { person } = useAccount()
  // Whoever knew their own amount has nothing on the bar, and chooses now what should stand there.
  const [own, setOwn] = useState<Plate>()
  const given = own ? [own] : plates
  const [thanks, setThanks] = useState('')
  const [problem, setProblem] = useState('')

  // Only now the page has its new height.
  useEffect(() => {
    if (thanks) onSent()
  }, [thanks])

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setProblem('')
    try {
      const { id } = await api<{ id: string }>('POST', '/messages', { kind: 'thanks', things: given.map(({ name }) => name), name: data.get('name'), text: data.get('text'), wall: true })
      await saveLetter(id, false)
      await saveSetting('support', rest((await getSetting('support'))?.solved ?? 0, 30))
      setThanks(String(data.get('name')))
    } catch (error) {
      setProblem((error as Error).message)
    }
  }

  if (thanks) return (
    <div data-note="green" className="note stick justify-center text-center" style={{ '--tilt': '1deg' } as React.CSSProperties}>
      <h2 className="title text-3xl">Thank you, {thanks}!</h2>
      <p className="mt-3">It stands on the wall now. Only you see it there, until I have found the payment in my app. Then everybody does.</p>
    </div>
  )
  return (
    <form onSubmit={send} data-note="yellow" className="note stick" style={{ '--tilt': '1deg' } as React.CSSProperties}>
      <h2 className="title text-center text-2xl">{given.length ? 'Write your name on it' : 'What should stand on the wall?'}</h2>
      {given.length ? (
        <>
          <div className="hot mt-10"><Things plates={given} large className="h-28" /></div>
          <div className="h-3 border-y-2 border-pen bg-[#c98d62]" />
          <input key={person?.name} name="name" aria-label="Your name" required maxLength={30} defaultValue={person?.name} placeholder="Your name" autoComplete="given-name" autoFocus className="hand relative mx-auto -mt-1 w-52 -rotate-1 rounded-md border-[1.5px] border-pen bg-white px-2 pb-0.5 text-center text-[1.7rem] placeholder:text-faint" />
          <label className="mt-4 grid gap-1 text-sm font-semibold">A few words, if you like<textarea name="text" maxLength={160} rows={2} placeholder="What did it help you with?" className="field field-sizing-content min-h-16 bg-white text-base font-normal" /></label>
          <button className="btn-primary mt-4 py-2.5 text-base">Put it on the wall</button>
          <p role="status" className={`mt-2 text-sm ${problem ? 'font-semibold text-fail' : 'text-muted'}`}>{problem || 'Everybody can read your name and your words there, as soon as I have found the payment in my app.'}</p>
        </>
      ) : (
        <ul className="mt-5 grid grid-cols-3 gap-2.5">
          {PLATES.map((plate) => <li key={plate.name}><button type="button" className="group w-full rounded-2xl border-[1.5px] border-pen bg-white/70 px-2 pt-5 pb-1.5 font-bold hover:bg-white" onClick={() => setOwn(plate)}><Things plates={[plate]} large className="h-17" />{plate.name}</button></li>)}
        </ul>
      )}
      <button type="button" className="mt-3 self-center text-sm font-semibold underline" onClick={onBack}>Back to the code</button>
    </form>
  )
}
