import { describe, expect, test, vi } from 'vitest'
import type { Message } from '@/features/ai/config'
import type { Interview } from '@/lib/db'
import { CALL, REPORT, TOPIC } from './example'
import { below, given, news, nextLook, opening, sheetOf, speech, spoken, takenBack, turns, withTurn } from './interview'
import { accentOf, accents, callerOf, homeAccent, names, PEOPLE, personOf, voiceFor } from './people'
import { hello, interviewer, withoutContacts } from './prompt'
import { material, readReport, reportQuestion, reportSchema, type Report } from './report'
import { LEVELS, ROUNDS, screenOf, STARTER, type Setup } from './rounds'
import { deal, draw, PRODUCTS, SITUATIONS, textsIn, TWISTS } from './situations'

const topics = Object.keys(ROUNDS) as Setup['topic'][]
const setup: Setup = { topic: 'React', level: 'Senior', minutes: 30, byVoice: true, accent: 'en-US' }
const nothing = new Map<string, number>()
const promptOf = (changes: Partial<Setup> = {}, past: Interview[] = []) => interviewer({ ...setup, ...changes }, past, deal({ ...setup, ...changes }, nothing))
const thinking = { type: 'thinking', thinking: '', signature: 'signed' }
const says = (text: string) => ({ role: 'assistant', content: [thinking, { type: 'text', text }] }) as Message
const interview = (changes: Partial<Interview> = {}): Interview => {
  const call = { ...setup, id: 1, startedAt: 0, used: 0, system: '', code: '', cost: 0, ...changes }
  return { messages: opening({ ...call, code: changes.topic === 'Machine coding' ? JSON.stringify(STARTER) : '', board: [] }, 'What is a key?'), ...call }
}
/** The same call, one turn later. */
const after = <T extends Interview>(call: T, said: string, answer: string, quiet = false) => ({ ...call, messages: [...withTurn(call, said, 0, { quiet }), says(answer)] })
const textOf = (message: Message) => (message.content as { text?: string }[]).map((block) => block.text)

describe('the conversation', () => {
  test('answers carry the clock, and the editor only when it changed', () => {
    const call = after(interview({ code: 'const a = 1' }), ' Identity. ', 'Why?')
    expect(textOf(call.messages.at(-2)!)).toEqual(['Identity.', '<editor>\nconst a = 1\n</editor>', '<clock>0 of 30 minutes</clock>'])
    const next = withTurn(call, 'More.', 31 * 60_000).at(-1)!
    expect(textOf(next)).toEqual(['More.', '<clock>31 of 30 minutes. Time is up.</clock>'])
    // An emptied editor is a change, too.
    expect(news({ ...call, code: '' })).toEqual([['editor', '']])
    expect(turns(call.messages).slice(0, 2)).toEqual([{ who: 'Interviewer', text: 'What is a key?', shown: [], nods: false }, { who: 'You', text: 'Identity.', shown: [['editor', 'const a = 1']], nods: false }])
    expect(spoken(next)).toBe('More.')
  })

  test('earlier messages never change, because Claude refuses an edited conversation', () => {
    const before = interview({ code: 'x' })
    const copy = structuredClone(before.messages)
    expect(withTurn(before, 'Answer', 5).slice(0, -1)).toEqual(copy)
  })

  test('of an app, only the files that changed go along, and the output', () => {
    const files = (more: object) => JSON.stringify({ ...STARTER, ...more })
    let call = interview({ topic: 'Machine coding', code: files({}) })
    expect(news(call)).toEqual([])
    call = after({ ...call, code: files({ 'Card.tsx': 'export const Card = 1' }), output: 'Error: Card is not defined' }, 'I moved the card out.', 'Okay.')
    expect(textOf(call.messages.at(-2)!).slice(1, -1)).toEqual(['<file name="Card.tsx">\nexport const Card = 1\n</file>', '<preview>\nError: Card is not defined\n</preview>'])
    expect(news(call)).toEqual([])
    expect(news({ ...call, code: files({}), output: '' })).toEqual([['Card.tsx', ''], ['preview', '']])
  })

  test('what the interviewer writes is taken out of their words, also halfway', () => {
    const answer = 'Look at this. What does it print?\n<editor>\n```js\nconst a = 1 < 2\n```\n</editor>'
    for (const part of ['Look at this. What does it print?\n<', 'Look at this. What does it print?\n<edi', 'Look at this. What does it print?\n<editor>\nconst', answer]) expect(speech(part)).toBe('Look at this. What does it print?')
    expect(speech('<board>\npoint a1b2\n</board>\nWhat is this for?')).toBe('What is this for?')
    expect(speech('Is a < b here?')).toBe('Is a < b here?')
    for (const silence of ['…', '...', ' … \n']) expect(speech(silence)).toBe('')
    expect(given(says(answer))).toEqual({ editor: 'const a = 1 < 2' })
    // It lands below your lines, and is nothing new to the interviewer.
    const call = after(interview({ code: 'mine()' }), 'Done.', answer)
    const code = below(call.code, given(says(answer)).editor!)
    expect(code).toBe('mine()\n\nconst a = 1 < 2\n')
    expect(news({ ...call, code })).toEqual([])
    expect(news({ ...call, code: `${code}// two` })).toHaveLength(1)
  })

  test('the sheet grows: the task, what you asked, and what changed', () => {
    let call = interview()
    expect(sheetOf(call.messages)).toEqual({ task: undefined, asked: [], changes: [] })
    call = after(call, 'I build shops.', 'Okay, so let us build a cart.\n<task>\n**The cart**\nFor a shop.\n- It counts\n</task>')
    call = after(call, 'How many people?', 'Two lakh a day.\n<asked>\nHow many people? Two lakh a day\n</asked>')
    expect(speech('Two lakh a day.\n<asked>\nHow many')).toBe('Two lakh a day.')
    // A model that writes the whole list again, or uses bullets, adds nothing twice.
    call = after(call, 'And offline?', 'Yes, please.\n<asked>\n- How many people? Two lakh a day\n- Offline? Yes\n</asked>\n<change>\nIt survives a reload\n</change>')
    expect(sheetOf(call.messages)).toEqual({ task: '**The cart**\nFor a shop.\n- It counts', asked: ['How many people? Two lakh a day', 'Offline? Yes'], changes: ['It survives a reload'] })
    // Your answers have a place of their own, so nobody has to say where to look.
    expect(turns(call.messages).filter((turn) => turn.who === 'Interviewer').map((turn) => turn.shown.map(([name]) => name))).toEqual([[], ['task'], [], ['change']])
  })

  test('lines that you take back are told once', () => {
    expect(takenBack('for (const a of b) {\n  con\n}\nlet x = 1', 'b.map((a) => a)\n  const y = 2')).toEqual(['for (const a of b) {', 'let x = 1'])
    const call = interview({ deleted: ['let x = 1'] })
    const next = after(call, 'Now with map.', 'Why?')
    expect(textOf(next.messages.at(-2)!)).toContain('<deleted>\nlet x = 1\n</deleted>')
    expect(textOf(withTurn({ ...next, deleted: ['let x = 1', 'let y = 1'] }, 'Because.', 0).at(-1)!)).toContain('<deleted>\nlet y = 1\n</deleted>')
  })

  test('the interviewer looks in a pause after new work, and asks once after a long silence', () => {
    const minute = 60_000
    const call = interview()
    // Nothing new: once after a while, and then they leave you alone.
    expect(nextLook(call, 0)).toBe(75_000)
    expect(nextLook(after(call, '', 'What are you thinking?', true), 0)).toBeUndefined()
    // Something new: 30 minutes and 15 looks are one every two minutes, but never while you type.
    const busy = { ...call, code: 'const a = 1' }
    expect(nextLook(busy, 0)).toBe(2 * minute)
    expect(nextLook(busy, 10 * minute)).toBe(5000)
    // They looked at your work and said nothing. If you get stuck now, they still ask.
    expect(nextLook(after(busy, '', '…', true), 0)).toBe(75_000)
  })

  test('a look is not an answer', () => {
    const call = after(interview({ code: 'a()' }), 'so this one goes', '…', true)
    expect(textOf(call.messages.at(-2)!)).toEqual(['<quiet>so this one goes</quiet>', '<editor>\na()\n</editor>', '<clock>0 of 30 minutes</clock>'])
    expect(turns(call.messages)).toEqual([{ who: 'Interviewer', text: 'What is a key?', shown: [], nods: false }, { who: 'You', text: '', shown: [['editor', 'a()']], nods: false }])
  })

  test('words that went out after a pause say so, and an interviewer who only listens nods', () => {
    const call = interview()
    const messages = [...withTurn(call, 'Now the reducer.', 0, { pause: 8 }), says('…')]
    expect(textOf(messages.at(-2)!)).toEqual(['Now the reducer.', '<pause>8 seconds</pause>', '<clock>0 of 30 minutes</clock>'])
    expect(turns(messages).slice(1)).toEqual([{ who: 'You', text: 'Now the reducer.', shown: [], nods: false }, { who: 'Interviewer', text: '', shown: [], nods: true }])
  })
})

describe('what a call is about', () => {
  test('there is enough for months, and no text stands there twice', () => {
    for (const topic of topics) expect([topic, SITUATIONS[topic].length >= 40]).toEqual([topic, true])
    const all = [...Object.values(SITUATIONS).flat(), ...PRODUCTS, ...Object.values(TWISTS).flat()]
    // Each text is the key under which its use is saved.
    expect(all.filter((text, i) => all.indexOf(text) !== i || text.length > 300)).toEqual([])
    // They stand in the middle of a sentence.
    expect(all.filter((text) => /[.?!]$/.test(text) || /^(A|An|The) /.test(text))).toEqual([])
  })

  test.each(topics)('%s: nothing comes back before all of it was there', (topic) => {
    const used = new Map<string, number>()
    const seen: string[] = []
    // Long calls take more than one. The last draw may already begin the second round.
    while (seen.length < SITUATIONS[topic].length) {
      const drawn = deal({ topic, minutes: seen.length % 2 ? 15 : 60 }, used)
      expect(drawn.situations.length).toBeGreaterThan(0)
      seen.push(...drawn.situations)
      for (const text of textsIn(drawn)) used.set(text, (used.get(text) ?? 0) + 1)
    }
    expect(new Set(seen.slice(0, SITUATIONS[topic].length)).size).toBe(SITUATIONS[topic].length)
  })

  test('the order is another one each time', () => {
    const orders = new Set(Array.from({ length: 20 }, () => draw(PRODUCTS, 5, nothing).join()))
    expect(orders.size).toBeGreaterThan(15)
  })

  test('the interviewer is told all of it, and a problem that you bring with you takes its place', () => {
    for (const topic of topics) {
      const drawn = deal({ topic, minutes: 60 }, nothing)
      const prompt = interviewer({ ...setup, topic, minutes: 60 }, [], drawn)
      for (const text of textsIn(drawn)) expect(prompt).toContain(text)
    }
    const problem = 'a wall of screens for a stadium'
    const drawn = deal({ topic: 'System design', minutes: 45, problem }, nothing)
    expect(drawn).toEqual({ situations: [], twist: expect.any(String) })
    const prompt = interviewer({ ...setup, topic: 'System design', problem }, [], drawn)
    expect(prompt).toContain(problem)
    expect(prompt).toContain(drawn.twist)
  })
})

describe('the instructions of the interviewer', () => {
  test('every round has its screen and its sheet, and every person their own way', () => {
    const seen = new Set<string>()
    for (const topic of topics) {
      for (const level of Object.keys(LEVELS) as Setup['level'][]) {
        for (const [i, who] of names.entries()) {
          const prompt = promptOf({ topic, level, who, minutes: [8, 15, 30, 45, 60, 90][i % 6]! })
          expect(prompt).not.toMatch(/undefined|\[object|NAME|\n\n\n/)
          expect({ editor: prompt.includes('</editor>'), board: prompt.includes('</board>') }).toEqual({ editor: screenOf(topic) !== 'project', board: screenOf(topic) === 'board' })
          for (const block of ['</task>', '</asked>', '</change>']) expect(prompt).toContain(block)
          expect(prompt).toContain(`You are ${who}, `)
          seen.add(prompt.split('\n')[0]!)
        }
      }
    }
    expect(seen.size).toBe(names.length)
  })

  test('only somebody from India mixes in Hindi, and everybody understands it', () => {
    for (const who of names) {
      const prompt = promptOf({ who })
      expect([who, prompt.includes('achha')]).toEqual([who, PEOPLE[who].accent === 'en-IN'])
      expect(prompt).toContain('If they mix in Hindi or another language, you understand it')
    }
  })

  test('the app says hello, so that the first request comes after your first words', () => {
    for (const who of names) {
      const words = Array.from({ length: 30 }, () => hello({ ...setup, who }))
      expect(new Set(words).size).toBe(3)
      for (const text of words) {
        expect(text).toContain(who)
        expect(text).toMatch(/about yourself|who you are/)
        expect(text).not.toContain('NAME')
      }
    }
    const [first, second] = opening({ topic: 'React', code: '', minutes: 30 }, 'Hello.')
    expect([first!.role, second!.role, spoken(second!)]).toEqual(['user', 'assistant', 'Hello.'])
  })

  test('a call about your own code begins with that code, and not with you', () => {
    const exercise = { title: 'The list that lied', problem: 'It shows old rows.', requirements: ['New rows win.'], twist: { story: 'Later', requirements: ['It can be cancelled.'] } }
    const call = { ...setup, topic: 'JavaScript', minutes: 10, defends: 'the-list' } as const
    const words = hello(call, exercise)
    expect(speech(words)).toMatch(/The list that lied/)
    expect(sheetOf([says(words)]).task).toBe('**The list that lied**\nIt shows old rows.\n- New rows win.\n- It can be cancelled.')
    const prompt = interviewer(call, [], deal(call, nothing), exercise)
    expect(prompt).toContain('It can be cancelled.')
    expect(prompt).not.toMatch(/undefined|# The start|\n\n\n|<task>/)
    // Only the change at the end comes by chance.
    expect(textsIn(deal(call, nothing))).toHaveLength(1)
    const page = { ...call, topic: 'Machine coding' } as const
    expect(['pages', 'incidents', 'apps'].map((kind) => /They (repaired a page|found out why|write a React app)/.exec(interviewer(page, [], deal(page, nothing), exercise, kind))?.[1])).toEqual(['repaired a page', 'found out why', 'write a React app'])
  })

  test('the interviewer reads your résumé and the job, if you give them', () => {
    for (const none of [{}, { resume: '', job: '' }]) expect(promptOf(none)).not.toMatch(/undefined|<job>|<resume>|before the call/)
    const [resume, job] = ['Cut the load time by 40%.', 'Checkout team, React.']
    const both = promptOf({ resume, job })
    expect(both).toContain('<job>\nCheckout team, React.\n</job>')
    expect(both).toContain('<resume>\nCut the load time by 40%.\n</resume>')
    for (const [one, other] of [[{ resume }, '<job>'], [{ job }, '<resume>']] as const) expect(promptOf(one)).not.toMatch(new RegExp(`undefined|${other}`))
  })

  test('contact details are taken out of a résumé, and nothing else', () => {
    const work = `Frontend Engineer, Acme, 2019-2023 and 2015-2019
03.2019-12.2023: cut the bundle from 1.2 MB to 340 kB for 10 000 000 users, with Next.js/React
Moved netflix.com/browse to Node 22.14.0 and @tanstack/react-query`
    for (const contact of ['asha.rao+jobs@mail.example', '+91 98765 43210', '9876543210', '(415) 555-2671', '+49 (170) 123-45-67', 'linkedin.com/in/asha', 'in.linkedin.com/in/asha-rao', 'https://asha.example/cv?x=1', 'www.asha.example', 'github.com/asha'])
      expect(withoutContacts(`Asha | ${contact} | Pune\n${work}`)).toBe(`Asha |  | Pune\n${work}`)
  })

  test('every question of all earlier reports is known, and the latest weak spots', () => {
    const report = (n: number) => ({ questions: [{ question: `Question ${n}?` }], missed: [{ concept: `Concept ${n}` }] }) as Report
    const past = Array.from({ length: 9 }, (_, i) => interview({ report: report(i) }))
    const prompt = promptOf({}, [...past, interview({ topic: 'JavaScript', report: { questions: [{ question: 'What is a promise?' }], missed: [] } as unknown as Report })])
    for (let i = 0; i < 9; i++) expect(prompt).toContain(`- Question ${i}?`)
    expect([4, 5, 8].map((i) => prompt.includes(`- Concept ${i}`))).toEqual([false, true, true])
    expect(prompt).not.toContain('What is a promise?')
    expect(promptOf()).not.toContain('practised this round before')
  })
})

describe('people and their voices', () => {
  /** What browsers offer, as they say it (December 2026). */
  const voices = (...list: [name: string, lang: string][]) => list.map(([name, lang]) => ({ name, lang }))
  const mac = voices(['Daniel', 'en-GB'], ['Karen', 'en-AU'], ['Moira', 'en-IE'], ['Rishi', 'en-IN'], ['Samantha', 'en-US'], ['Tessa', 'en-ZA'], ['Google US English', 'en-US'], ['Google UK English Female', 'en-GB'], ['Google UK English Male', 'en-GB'])
  const edge = voices(['Microsoft Ravi - English (India)', 'en-IN'], ['Microsoft Heera - English (India)', 'en-IN'], ['Microsoft Neerja Online (Natural) - English (India)', 'en-IN'], ['Microsoft Prabhat Online (Natural) - English (India)', 'en-IN'], ['Microsoft Zira - English (United States)', 'en-US'], ['Microsoft Guy Online (Natural) - English (United States)', 'en-US'], ['Microsoft Aria Online (Natural) - English (United States)', 'en-US'], ['Microsoft Sonia Online (Natural) - English (United Kingdom)', 'en-GB'], ['Microsoft Ryan Online (Natural) - English (United Kingdom)', 'en-GB'], ['Microsoft Natasha Online (Natural) - English (Australia)', 'en-AU'])
  const android = voices(['English India', 'en_IN'], ['English United States', 'en_US'])

  test('everybody gets a voice that fits', () => {
    const on = (list: typeof mac) => Object.fromEntries(names.map((name) => [name, voiceFor(name, list)?.name.replace(/Microsoft (\w+).*/, '$1')]))
    // A Mac without any extra voice has one from India. Meera then borrows a woman's voice from somewhere else.
    expect(on(mac)).toEqual({ Rishi: 'Rishi', Meera: 'Karen', Kiran: 'Rishi', Maya: 'Samantha', Alex: expect.any(String), Emma: 'Google UK English Female', Daniel: 'Daniel', Ruby: 'Karen' })
    expect(on(edge)).toEqual({ Rishi: 'Prabhat', Meera: 'Neerja', Kiran: 'Prabhat', Maya: 'Aria', Alex: 'Guy', Emma: 'Sonia', Daniel: 'Ryan', Ruby: 'Natasha' })
    expect(on(android)).toMatchObject({ Rishi: 'English India', Meera: 'English India', Maya: 'English United States' })
    expect(voiceFor('Rishi', [])).toBeUndefined()
    expect(android.map(accentOf)).toEqual(['en-IN', 'en-US'])
  })

  test('there is a man and a woman from India, and at least one person for each accent', () => {
    expect(names.filter((name) => PEOPLE[name].accent === 'en-IN').map((name) => PEOPLE[name].sounds)).toEqual(expect.arrayContaining(['man', 'woman']))
    for (const accent of accents) expect(names.some((name) => PEOPLE[name].accent === accent)).toBe(true)
  })

  test('who lives in India is called by somebody from India, whatever the language of the computer', () => {
    expect([homeAccent('Asia/Kolkata', 'en-US'), homeAccent('Asia/Calcutta', 'en-GB'), homeAccent('Europe/London', 'en-GB'), homeAccent('Europe/Berlin', 'de')]).toEqual(['en-IN', 'en-IN', 'en-GB', 'en-US'])
    expect([0, 1, 2, 3].map((day) => callerOf(day, 'en-IN'))).toEqual(['Rishi', 'Meera', 'Kiran', 'Rishi'])
  })

  test('interviews from before the faces keep the name of their voice', () => {
    expect(['Rishi', 'Daniel (Enhanced)', 'Samantha', 'Google UK English Female', 'Microsoft Ravi - English (India)', undefined].map((voice) => personOf({ voice }))).toMatchObject([
      { name: 'Rishi', face: 'Rishi' }, { name: 'Daniel', face: 'Daniel' }, { name: 'Samantha', face: 'Alex' }, { name: 'Alex', face: 'Alex' }, { name: 'Alex', face: 'Alex' }, { name: 'Alex', face: 'Alex' },
    ])
    expect(personOf({ who: 'Meera', voice: 'Samantha' })).toMatchObject({ name: 'Meera', face: 'Meera', accent: 'en-IN' })
  })
})

describe('the report', () => {
  test('sees everything the interviewer saw, and its schema is valid for the API', () => {
    const call = after(interview({ code: 'x()' }), 'It gives identity.', '<board>\nbox "CDN" at 1,1\n</board>Why?')
    const { messages } = reportQuestion({ ...call, used: 65_000, sketch: 'cGljdHVyZQ==' })
    const [words, picture] = messages[0]!.content as { text: string }[]
    expect(words!.text).toContain('Interviewer: What is a key?\n\nCandidate: It gives identity.\n<editor>\nx()\n</editor>\n<clock>0 of 30 minutes</clock>\n\nInterviewer: <board>\nbox "CDN" at 1,1\n</board>Why?')
    expect(words!.text).toContain('Time: 1 of 30 minutes. The call ended early')
    const [full] = textOf(reportQuestion({ ...call, used: 29 * 60_000, job: 'Checkout team, React.' }).messages[0]!)
    expect(full).toMatch(/\nTime: 29 of 30 minutes\n\n<job>\nCheckout team, React\.\n<\/job>\n\n<transcript>\n/)
    expect(words!.text).not.toMatch(/undefined|\[object/)
    expect(picture).toMatchObject({ type: 'image', source: { data: 'cGljdHVyZQ==' } })
    expect(new Set(material.map((m) => m.path)).size).toBe(material.length)

    // Structured outputs need every property listed, and no others allowed.
    const visit = (node: unknown): void => {
      if (typeof node !== 'object' || node === null) return
      if ('properties' in node && 'required' in node) {
        expect(node).toMatchObject({ type: 'object', additionalProperties: false, required: Object.keys(node.properties as object) })
      }
      // OpenAI documents only text here.
      if ('enum' in node) expect(node).toMatchObject({ type: 'string', enum: (node.enum as unknown[]).map(String) })
      Object.values(node).forEach(visit)
    }
    visit(reportSchema)
  })

  test('small gaps are filled, but without a verdict it is no report', () => {
    const score = { score: 4, why: 'Because.' }
    const some = { verdict: 'Pass', summary: 'Good.', scores: { correctness: score, depth: score, problemSolving: score, communication: { score: '3' } }, sheet: [{ line: 'It counts', result: 'met' }], extra: 1 }
    expect(readReport(JSON.stringify(some))).toEqual({
      verdict: 'Pass', summary: 'Good.', work: '', questions: [], missed: [], improve: [], revise: [],
      scores: { correctness: { score: '4', why: 'Because.' }, depth: { score: '4', why: 'Because.' }, problemSolving: { score: '4', why: 'Because.' }, communication: { score: '3', why: '' } },
      introduction: { strong: '', leaveOut: '', better: '' },
      sheet: [{ line: 'It counts', result: 'met', moment: '' }],
    })
    for (const broken of [{}, { ...some, verdict: 'Great' }, { ...some, scores: {} }, { ...some, sheet: [{ line: 'x' }] }]) expect(() => readReport(JSON.stringify(broken))).toThrow('not complete')
  })
})

vi.hoisted(() => Object.assign(globalThis, { localStorage: { getItem: () => null, setItem: () => {} } }))

describe('the example that everybody can watch', () => {
  test('has everything that a real call has, and no tag is visible', () => {
    expect(CALL.map(({ role }) => role)).toEqual(CALL.map((_, i) => (i % 2 ? 'user' : 'assistant')))
    const { task, asked, changes } = sheetOf(CALL)
    expect([!!task, asked.length, changes.length]).toEqual([true, 1, 1])
    expect(turns(CALL).filter(({ text }) => /<\/?[a-z]+>/.test(text))).toEqual([])
  })

  test('its report is a complete one, goes through the sheet, and leads to pages that exist', () => {
    expect(readReport(JSON.stringify(REPORT))).toEqual(REPORT)
    const { task, changes } = sheetOf(CALL)
    expect(REPORT.sheet).toHaveLength(task!.match(/^- /gm)!.length + changes.length)
    for (const { line } of REPORT.sheet!.slice(0, -1)) expect(task).toContain(line)
    expect(REPORT.revise.filter(({ link }) => !material.some(({ path }) => path === link))).toEqual([])
  })

  test('gives no situation away', () => expect(SITUATIONS[TOPIC].filter((text) => /quiz|shuffl|random/i.test(text))).toEqual([]))
})
