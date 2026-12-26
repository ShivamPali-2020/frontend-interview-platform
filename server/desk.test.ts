import { afterAll, beforeAll, expect, test } from 'vitest'
import type { Letter, Me, Member, Numbers } from '../src/lib/api.ts'
import { openSite } from './testing.ts'
import { today } from './usage.ts'
import { countVisit } from './visits.ts'

let gym: Awaited<ReturnType<typeof openSite>>
type Person = Awaited<ReturnType<typeof gym.person>>
let owner: Person, admin: Person, member: Person, student: Person
beforeAll(async () => {
  gym = await openSite()
  owner = await gym.person('owner')
  admin = await gym.person('asha')
  member = await gym.person('mo')
  student = await gym.person('sia')
  await owner.ask('PUT', `/api/desk/people/${admin.id}`, { staff: 'admin' })
  await admin.ask('PUT', `/api/desk/people/${member.id}`, { staff: 'member' })
})
afterAll(() => gym.close())

const me = async (who: Person) => (await who.ask('GET', '/api/me')).body as Me
const numbers = async (days = 7) => (await member.ask('GET', `/api/desk/numbers?days=${days}`)).body as Numbers
/** As a page does it when somebody leaves. */
const visit = (pairs: unknown, { origin = gym.site, agent = 'Mozilla/5.0 Chrome/159', country }: { origin?: string; agent?: string; country?: string } = {}) =>
  countVisit(Object.assign(new Request(`${gym.site}/api/visits`, { method: 'POST', headers: { origin, 'user-agent': agent }, body: JSON.stringify(pairs) }), { cf: { country } }) as never, gym.env)

test('everybody is a student, until an admin gives them a role', async () => {
  expect((await Promise.all([owner, admin, member, student].map(me))).map(({ staff, waiting }) => [staff, waiting])).toEqual([['owner', 0], ['admin', 0], ['member', 0], [undefined, undefined]])
  await admin.ask('PUT', `/api/desk/people/${member.id}`, { staff: null })
  expect((await me(member)).staff).toBeUndefined()
  await admin.ask('PUT', `/api/desk/people/${member.id}`, { staff: 'member' })
  expect((await admin.ask('PUT', `/api/desk/people/${member.id}`, { staff: 'owner' })).status).toBe(400)
})

test('for a student there is no front desk, and a member cannot do what only admins can', async () => {
  const all = [['GET', '/numbers'], ['GET', '/messages'], ['PUT', '/messages/x'], ['DELETE', '/messages/x'], ['PUT', '/news'], ['DELETE', '/news']] as const
  const admins = [['GET', '/people'], ['PUT', `/people/${student.id}`], ['DELETE', `/people/${student.id}`], ['POST', `/people/${student.id}/call`], ['GET', '/rules'], ['PUT', '/rules']] as const
  const statusOf = async (who: Person | undefined, [method, path]: readonly [string, string]) => (await (who?.ask ?? gym.ask)(method, `/api/desk${path}`)).status
  for (const address of [...all, ...admins]) expect([address, await statusOf(student, address), await statusOf(undefined, address)]).toEqual([address, 404, 401])
  for (const address of admins) expect([address, await statusOf(member, address)]).toEqual([address, 403])
  expect((await me(student)).person).toBeDefined()
})

test('nobody can touch the owner, or lock themselves out', async () => {
  for (const [who, whom] of [[admin, owner], [admin, admin], [owner, owner]] as const) {
    expect((await who.ask('PUT', `/api/desk/people/${whom.id}`, { staff: null })).status).toBe(403)
    expect((await who.ask('DELETE', `/api/desk/people/${whom.id}`)).status).toBe(403)
  }
  expect((await admin.ask('PUT', '/api/desk/people/nobody', { staff: null })).status).toBe(404)
  expect([(await me(owner)).staff, (await me(admin)).staff]).toEqual(['owner', 'admin'])
})

test('admins see people, find them, and can remove an account with everything in it', async () => {
  const tara = await gym.person('tara')
  await tara.sync(0, { kind: 'summary', key: '', value: JSON.stringify({ open: ['debounce', 'retry'], solved: { debounce: 5 }, days: 2, last: 5 }), at: 5 })
  await gym.env.DB.prepare("INSERT INTO usage VALUES (?, 'call', ?, 9)").bind(tara.id, today()).run()
  const find = async (search: string) => (await admin.ask('GET', `/api/desk/people?search=${search}`)).body as Member[]
  // Who helps comes first.
  expect(((await admin.ask('GET', '/api/desk/people')).body as Member[]).map(({ name }) => name)).toEqual(['owner', 'asha', 'mo', 'tara', 'sia'])
  expect(await find('TARA')).toEqual([{ id: tara.id, name: 'tara', username: 'tara', email: 'tara@example.com', image: null, since: expect.stringContaining('T'), seen: expect.stringContaining('T'), summary: '{"solved":{"debounce":5},"days":2,"last":5}', called: 1 }])
  expect(await find('%25')).toEqual([])
  expect((await find('owner'))[0]!.staff).toBe('owner')

  await admin.ask('POST', `/api/desk/people/${tara.id}/call`)
  expect((await find('tara'))[0]!.called).toBe(0)
  expect((await admin.ask('DELETE', `/api/desk/people/${tara.id}`)).status).toBe(200)
  expect(await gym.rows(tara.id)).toEqual([])
  expect((await me(tara)).person).toBeUndefined()
})

test('visits are only sums, and still tell how many different people came', async () => {
  const day = today()
  await visit([['visitor', 'new'], ['hour', '21'], ['device', 'phone'], ['from', 'www.linkedin.com'], ['page', '/'], ['page', '/react']], { country: 'IN' })
  await visit([['visitor', '3'], ['page', '/react']], { country: 'IN' })
  // Somebody who was here yesterday, and went on to another page later today.
  await visit([['visitor', '1'], ['page', '/react']], { country: 'DE' })
  await visit([['page', '/css'], ['error', '/css TypeError: … is not a function']])
  const { results } = await gym.env.DB.prepare('SELECT * FROM visit').all()
  expect(results.every((row) => Object.keys(row).join() === 'kind,day,name,count')).toBe(true)

  // The one of yesterday, and one who comes every day.
  await gym.env.DB.prepare("INSERT INTO visit VALUES ('visitor', ?1 - 1, '20', 1), ('visitor', ?1 - 1, 'new', 1), ('visitor', ?1 - 9, '1', 5), ('page', ?1 - 9, '/old', 1)").bind(day).run()
  const { from, days, names } = await numbers()
  expect(from).toBe(day - 6)
  expect(days).toEqual([
    { day: day - 9, fresh: 0, back: 5, people: 0 },
    { day: day - 1, fresh: 1, back: 1, people: 2 },
    // Three came today. One of them was here yesterday, and one three days ago, so only one is new in these seven days.
    { day, fresh: 1, back: 2, people: 1 },
  ])
  const byKind = (kind: string) => names.filter((row) => row.kind === kind).map(({ name, count }) => [name, count])
  expect(byKind('page')).toEqual([['/react', 3], ['/', 1], ['/css', 1]])
  expect(byKind('country')).toEqual([['IN', 2], ['DE', 1]])
  expect([byKind('from'), byKind('hour'), byKind('device')]).toEqual([[['www.linkedin.com', 1]], [['21', 1]], [['phone', 1]]])
  expect(byKind('error')).toEqual([['/css TypeError: … is not a function', 1]])
  expect((await numbers(30)).days.find((row) => row.day === day - 9)).toMatchObject({ back: 5, people: 0 })
})

test('what does not look like a visit is not counted', async () => {
  const count = async () => (await gym.env.DB.prepare('SELECT coalesce(sum(count), 0) AS count FROM visit').first<number>('count'))!
  const before = await count()
  await visit([['visitor', '91'], ['visitor', 'shivam'], ['page', 'https://evil.example'], ['page', '/Join/SECRET'], ['hour', '24'], ['constructor', 'x'], ['from', '<b>'], 'page', null, ['page']])
  await visit([['page', '/react']], { agent: 'Googlebot/2.1' })
  for (const body of [{}, null, 7, 'x']) expect((await visit(body)).status).toBe(204)
  expect((await visit([['page', '/react']], { origin: 'https://evil.example' })).status).toBe(403)
  expect(await count()).toBe(before)

  // Many invented names cannot fill the database. What is known goes on.
  const names = Array.from({ length: 1100 }, (_, i) => ['page', `/invented/${i}`])
  for (let i = 0; i < 1100; i += 100) await visit(names.slice(i, i + 100))
  const rows = await gym.env.DB.prepare("SELECT count(*) AS count FROM visit WHERE kind = 'page' AND day = ?").bind(today()).first<number>('count')
  expect(rows).toBeLessThan(1100)
  await visit([['page', '/react']])
  expect((await numbers()).names.find(({ name }) => name === '/react')!.count).toBe(4)
})

test('the numbers know what people with an account solved and gave up on, but not who', async () => {
  const summary = (open: string[], solved: object, last: number) => ({ kind: 'summary', key: '', value: JSON.stringify({ open, solved, days: 1, last }), at: 9 })
  await student.sync(0, summary(['debounce', 'retry'], { debounce: 5 }, Date.now()), { kind: 'interviews', key: '7', value: JSON.stringify({ topic: 'React', startedAt: Date.now(), report: { verdict: 'Pass' } }), at: 9 })
  await member.sync(0, summary(['debounce'], { debounce: 6 }, 6))
  const { people, solved, open, interviews, calls, fullDays } = await numbers()
  expect(people).toEqual({ total: 4, fresh: 4, active: 1 })
  expect(solved).toEqual([{ slug: 'debounce', count: 2 }])
  expect(open.toSorted((a, b) => b.count - a.count)).toEqual([{ slug: 'debounce', count: 2 }, { slug: 'retry', count: 1 }])
  expect(interviews).toEqual([{ topic: 'React', verdict: 'Pass', count: 1 }])
  expect([calls, fullDays]).toEqual([{ today: 0, limit: 20 }, 0])
  expect(JSON.stringify(await numbers())).not.toContain(student.id)
})

test('anybody can write, and only who has the id can read the answer', async () => {
  const send = async (body: object) => (await gym.ask('POST', '/api/messages', { body })).body.id as string
  const read = async (...ids: string[]) => (await gym.ask('GET', `/api/messages?ids=${ids.join()}`)).body
  const id = await send({ kind: 'mistake', text: ' The third check is wrong. ', name: ' Ravi ', page: '/react/apps/otp', wall: true })
  await student.ask('POST', '/api/messages', { kind: 'idea', text: 'More about grids', page: 'javascript:alert(1)' })
  expect((await me(member)).waiting).toBe(2)
  const letters = (await member.ask('GET', '/api/desk/messages')).body as Letter[]
  expect(letters.map(({ kind, text, name, page, wall }) => ({ kind, text, name, page, wall }))).toEqual([
    { kind: 'idea', text: 'More about grids', name: 'sia', page: null, wall: 0 },
    { kind: 'mistake', text: 'The third check is wrong.', name: 'Ravi', page: '/react/apps/otp', wall: 0 },
  ])
  expect(JSON.stringify(letters)).not.toContain('example.com')

  expect(await read(id)).toMatchObject([{ id, answer: null }])
  await member.ask('PUT', `/api/desk/messages/${id}`, { answer: 'You are right. Thank you!', done: true })
  expect(await read(id, 'invented')).toEqual([{ id, kind: 'mistake', text: 'The third check is wrong.', name: 'Ravi', things: null, pinned: 0, at: expect.any(Number), answer: 'You are right. Thank you!' }])
  expect(await read()).toEqual([])
  expect((await me(member)).waiting).toBe(1)
  // Ticking it off or on leaves the answer alone.
  await member.ask('PUT', `/api/desk/messages/${id}`, { done: false })
  expect((await read(id))[0].answer).toBe('You are right. Thank you!')

  for (const body of [{ kind: 'spam', text: 'x' }, { kind: 'idea', text: '  ' }, { kind: 'idea', text: 'x'.repeat(2001) }]) expect((await gym.ask('POST', '/api/messages', { body })).status).toBe(400)
})

test('only a thank-you that may be shown can hang on the wall', async () => {
  const wall = async () => (await gym.ask('GET', '/api/messages/wall')).body
  const send = async (body: object) => (await gym.ask('POST', '/api/messages', { body: { kind: 'thanks', ...body } })).body.id as string
  const [open, secret] = [await send({ text: 'Got the job!', name: 'Priya', wall: true }), await send({ text: 'Please keep it to yourself' })]
  expect(await wall()).toEqual([])
  for (const id of [open, secret]) await member.ask('PUT', `/api/desk/messages/${id}`, { pinned: true })
  expect(await wall()).toEqual([{ text: 'Got the job!', name: 'Priya', things: null }])
  await member.ask('DELETE', `/api/desk/messages/${open}`)
  expect(await wall()).toEqual([])
})

test('a treat needs no words, and everybody sees it when the team has found the payment', async () => {
  const send = (body: object) => gym.ask('POST', '/api/messages', { body: { kind: 'thanks', name: 'Priya', wall: true, ...body } })
  const { id } = (await send({ things: ['Chai', 'Coffee'] })).body as { id: string }
  const own = async () => (await gym.ask('GET', `/api/messages?ids=${id}`)).body[0]
  const wall = async () => (await gym.ask('GET', '/api/messages/wall')).body
  expect(await own()).toMatchObject({ text: '', name: 'Priya', things: 'Chai,Coffee', pinned: 0 })
  expect(await wall()).toEqual([])
  expect((await member.ask('GET', '/api/desk/messages')).body).toContainEqual(expect.objectContaining({ id, things: 'Chai,Coffee', wall: 1, done: 0 }))
  await member.ask('PUT', `/api/desk/messages/${id}`, { pinned: true, done: true })
  expect(await wall()).toEqual([{ text: '', name: 'Priya', things: 'Chai,Coffee' }])
  expect((await own()).pinned).toBe(1)
  await member.ask('DELETE', `/api/desk/messages/${id}`)

  for (const things of [[], 'Chai', ['<b>x</b>'], ['chai'], Array(11).fill('Chai')]) expect((await send({ things })).status).toBe(400)
  // Nothing comes along with an idea.
  const idea = (await send({ kind: 'idea', text: 'More chai', things: ['Chai'] })).body.id as string
  expect((await gym.ask('GET', `/api/messages?ids=${idea}`)).body[0].things).toBeNull()
  await member.ask('DELETE', `/api/desk/messages/${idea}`)
})

test('a day has room for a hundred messages', async () => {
  await gym.env.DB.prepare(`INSERT INTO message (id, kind, text, wall, at) SELECT 'many' || value, 'idea', 'x', 0, ? FROM json_each(?)`).bind(Date.now(), JSON.stringify(Array.from({ length: 100 }, (_, i) => i))).run()
  expect((await gym.ask('POST', '/api/messages', { body: { kind: 'idea', text: 'One more' } })).status).toBe(429)
  await gym.env.DB.prepare("DELETE FROM message WHERE id LIKE 'many%'").run()
})

test('one note hangs at the entrance until its time is over', async () => {
  const news = async () => (await gym.ask('GET', '/api/me')).body.news
  const put = (body: object) => member.ask('PUT', '/api/desk/news', body)
  expect(await news()).toBeUndefined()
  for (const to of ['//evil.example', 'javascript:alert(1)', 'http://evil.example', '/a b']) expect((await put({ text: 'x', to })).status, to).toBe(400)
  expect((await put({ text: ' ' })).status).toBe(400)
  expect((await put({ text: ' Ten new apps ', to: '/react', days: 3 })).status).toBe(200)
  expect(await news()).toEqual({ id: expect.any(Number), text: 'Ten new apps', to: '/react', until: expect.any(Number) })
  await gym.env.DB.prepare("UPDATE site SET value = json_set(value, '$.until', 5) WHERE key = 'news'").run()
  expect(await news()).toBeUndefined()
  await put({ text: 'Again' })
  await member.ask('DELETE', '/api/desk/news')
  expect(await news()).toBeUndefined()
})

test('an admin can close what costs something or annoys, and open it again', async () => {
  const rules = (await admin.ask('GET', '/api/desk/rules')).body
  expect(rules).toEqual({ free: true, calls: 20, messages: true, accounts: true })
  const put = (changes: object) => admin.ask('PUT', '/api/desk/rules', { ...rules, ...changes })
  for (const bad of [{ calls: -1 }, { calls: 1.5 }, { free: 'yes' }, { accounts: undefined }]) expect((await put(bad)).status).toBe(400)

  await put({ messages: false, accounts: false })
  expect((await gym.ask('GET', '/api/me')).body.messages).toBe(false)
  expect((await gym.ask('POST', '/api/messages', { body: { kind: 'idea', text: 'x' } })).status).toBe(403)
  const join = () => gym.ask('POST', '/api/auth/sign-up/email', { body: { name: 'late', email: 'late@example.com', password: 'only-for-tests' } })
  expect((await join()).status).toBe(400)
  // Who has an account still gets in.
  expect((await gym.ask('POST', '/api/auth/sign-in/email', { body: { email: 'sia@example.com', password: 'only-for-tests' } })).status).toBe(200)
  await put({})
  expect((await join()).status).toBe(200)
})
