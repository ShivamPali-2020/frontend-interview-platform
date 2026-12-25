import { useState } from 'react'
import { Section } from '@/design/Text'
import { Written } from '@/features/ai/ui'
import { refresh, useAccount } from '@/lib/account'
import { api, type Partner } from '@/lib/api'
import { sync } from '@/lib/sync'
import { firstName, summaryFrom } from './friend'

/** After you solved a problem: how your partners did it, and a challenge for those who have not. `show` puts their code into words. */
export function Together({ slug, show }: { slug: string; show: (code: string) => string }) {
  const { partners } = useAccount()
  return partners.length > 0 && (
    <Section title="You and your partners">
      <ul className="space-y-3">{partners.map((partner) => <li key={partner.id}><Friend partner={partner} slug={slug} show={show} /></li>)}</ul>
    </Section>
  )
}

function Friend({ partner, slug, show }: { partner: Partner; slug: string; show: (code: string) => string }) {
  const { person, challenges } = useAccount()
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')
  const name = firstName(partner)
  const sent = challenges.some((c) => c.sender === person?.id && c.receiver === partner.id && c.slug === slug)
  const attempt = (work: Promise<unknown>) => void work.catch((error: Error) => setProblem(error.message))

  async function look() {
    // The server has to know first that you have solved it, too.
    await sync()
    setCode((await api<{ code: string }>('GET', `/partners/${partner.id}/solutions/${slug}`)).code)
  }
  const challenge = () => api('PUT', `/partners/${partner.id}/challenges/${slug}`).then(refresh)

  return (
    <>
      {slug in summaryFrom(partner).solved
        ? !code && <button className="btn" onClick={() => attempt(look())}>See how {name} solved it</button>
        : sent ? <p className="text-muted">{name} has your challenge.</p> : <button className="btn" onClick={() => attempt(challenge())}>Challenge {name}</button>}
      {code && <><p className="mb-2 font-bold">{name} solved it like this</p><Written text={show(code)} /></>}
      {problem && <p role="alert" className="mt-2 text-sm text-fail">{problem}</p>}
    </>
  )
}
