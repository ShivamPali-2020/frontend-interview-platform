import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { fromOpenRouter } from './openrouter'
import { Thinking } from './ui'

/** Where you land after the login at OpenRouter. */
export default function Connected() {
  const [answer] = useSearchParams()
  const navigate = useNavigate()
  const [problem, setProblem] = useState('')
  // The code works only once, and in development React runs every effect twice.
  const begun = useRef(false)
  useEffect(() => {
    if (begun.current) return
    begun.current = true
    fromOpenRouter(answer).then((back) => navigate(back, { replace: true }), (error: Error) => setProblem(error.message))
  }, [answer, navigate])

  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <h1 className="title mb-4 text-4xl">{problem ? 'Not connected' : 'Connecting OpenRouter'}</h1>
      {problem ? <p role="alert">{problem} <Link to="/profile#ai" className="font-semibold text-accent underline">Try again</Link></p> : <Thinking label="One moment" />}
    </div>
  )
}
