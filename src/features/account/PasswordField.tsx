import { useId, useState } from 'react'
import { SHORTEST } from '@/lib/password'

/** A password that you can look at while you type, so nobody has to type it twice. */
export function PasswordField({ label = 'Password', fresh = false }: { label?: string; fresh?: boolean }) {
  const id = useId()
  const [shown, setShown] = useState(false)
  return (
    <div>
      <label className="mb-1 block font-bold" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} name="password" type={shown ? 'text' : 'password'} autoComplete={fresh ? 'new-password' : 'current-password'} required minLength={fresh ? SHORTEST : undefined} maxLength={200} aria-describedby={fresh ? `${id}-rule` : undefined} className="field w-full pr-16 text-base" />
        <button type="button" aria-label={shown ? 'Hide the password' : 'Show the password'} className="absolute inset-y-0 right-0 px-3 text-muted underline hover:text-accent" onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button>
      </div>
      {fresh && <p id={`${id}-rule`} className="mt-1 text-muted">At least {SHORTEST} characters. Three words in a row are easy to remember.</p>}
    </div>
  )
}
