import { useRef, useState, type SubmitEvent } from 'react'
import { login, type User } from './api'
import { Field } from './Field'

export function LoginForm({ onSuccess }: { onSuccess: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState('')
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  // Calculated, not stored, so they always match the fields.
  const emailError = /^\S+@\S+\.\S+$/.test(email.trim()) ? '' : 'Enter a valid email'
  const passwordError = password ? '' : 'Enter your password'

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (pending) return
    setSubmitted(true)
    setServerError('')
    if (emailError) return emailRef.current?.focus()
    if (passwordError) return passwordRef.current?.focus()

    setPending(true)
    try {
      onSuccess(await login(email.trim(), password))
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Something went wrong')
      setPassword('')
      // The empty password is our doing, so do not complain about it yet.
      setSubmitted(false)
      setPending(false)
      passwordRef.current?.focus()
    }
  }

  return (
    // noValidate: otherwise the browser blocks the submit and shows its own messages.
    <form onSubmit={submit} noValidate className="mt-6 space-y-4">
      <Field ref={emailRef} label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={submitted ? emailError : ''} />
      <Field ref={passwordRef} label="Password" type={visible ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={setPassword} error={submitted ? passwordError : ''} />
      <button type="button" className="text-sm text-blue-700 underline" onClick={() => setVisible(!visible)}>
        {visible ? 'Hide password' : 'Show password'}
      </button>
      {serverError && <p role="alert" className="text-red-700">{serverError}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-blue-700 py-2 font-medium text-white disabled:opacity-60">
        {pending ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  )
}
