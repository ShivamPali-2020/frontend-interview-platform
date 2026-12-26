import type { RequestHandler } from 'express'
import { authOf, CODE_MINUTES, loginsOf, secretOf } from './auth.ts'
import type { Env } from './env.ts'
import { sign } from './lock.ts'
import { siteFor } from './site.ts'
import { Stop } from './stop.ts'
import { today } from './usage.ts'

/** So many codes go to one address on one day. The site has 100 a day for everybody together (docs/deploy.md). */
const PER_DAY = 5
/** What a browser accepts in a field for an address, but with a dot after the @. It lets no second address through. */
const ADDRESS = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/

/** Sends a code by email. Whoever can read it owns the address, and signs in with it (`/api/auth/sign-in/email-otp`). */
export const codes = (env: Env): RequestHandler => async (req, res) => {
  const { DB } = env
  const host = req.headers.host!
  if (!loginsOf(env, host).includes('email')) throw new Stop(404, 'This site does not send codes.')
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  if (email.length > 254 || !ADDRESS.test(email)) throw new Stop(400, 'This does not look like an email address.')
  if (!(await siteFor(env)).rules.accounts && !(await DB.prepare('SELECT 1 FROM user WHERE email = ?').bind(email).first()))
    throw new Stop(403, 'New accounts are switched off at the moment. You can use the site without one.')
  const [, counted] = await DB.batch([
    DB.prepare('DELETE FROM code WHERE day < ?').bind(today()),
    DB.prepare('INSERT INTO code (address, day, count) VALUES (?1, ?2, 1) ON CONFLICT DO UPDATE SET count = count + 1 WHERE count < ?3 RETURNING count')
      .bind(await sign(secretOf(env, host)!, `code for ${email}`), today(), PER_DAY),
  ])
  if (!counted!.results.length) throw new Stop(429, `This address got ${PER_DAY} codes today, and that is the limit. The newest one works for ${CODE_MINUTES} minutes.`)
  await send(env, host, email, await authOf(env, host).api.createVerificationOTP({ body: { email, type: 'sign-in' } }))
  res.json({})
}

async function send({ RESEND_API_KEY }: Env, host: string, to: string, code: string) {
  if (!RESEND_API_KEY) return console.log(`The code for ${to} is ${code}`) // Only on your own computer (`loginsOf`).
  const answer = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: `Engineering Gym <login@${host}>`, to: [to], subject: `${code} is your code for Engineering Gym`, text: textOf(code), html: htmlOf(code) }),
  })
  if (answer.ok) return
  const { name } = (await answer.json().catch(() => ({}))) as { name?: string }
  if (name?.endsWith('quota_exceeded')) throw new Stop(503, 'All codes of today are gone. Sign in with Google or GitHub, or come back tomorrow.')
  console.error(`The email with a code was refused: ${answer.status} ${name}`)
  throw new Stop(502, 'The email could not be sent. Try it again in a minute, or sign in with Google or GitHub.')
}

const USE = `It works for ${CODE_MINUTES} minutes. If you asked for several, only the newest one works.`
const IGNORE = 'You did not ask for it? Then somebody mistyped their address, and you can ignore this. Nobody reads answers to this email.'
const textOf = (code: string) => `Your code for Engineering Gym: ${code}\n\n${USE}\n\n${IGNORE}\n`
/** Programs for email know no style sheets of a site, so everything stands in the tags. */
const htmlOf = (code: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"></head>
<body style="margin:0;padding:32px 16px;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">
<div style="max-width:420px;margin:0 auto">
<div style="padding:28px 24px;border:2px solid #17161c;border-radius:3px 3px 26px 3px;background:#ffe27a;color:#17161c;text-align:center">
<p style="margin:0;font-weight:bold">Your code for Engineering Gym</p>
<p style="margin:16px 0;font:bold 40px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:6px">${code}</p>
<p style="margin:0;font-size:14px">${USE}</p>
</div>
<p style="margin:18px 4px;font-size:13px;opacity:.75">${IGNORE}</p>
</div></body></html>`
