import type { Message } from '@/features/ai/config'
import type { Report } from './report'

// A call that never took place, for everybody who wants to see one first. It is in the format of a real one, so that the same
// parts show it. Its topic is not among the situations, and no exercise has it, so it gives nothing away.

export const TOPIC = 'React'
export const MINUTES = 15

const rishi = (text: string): Message => ({ role: 'assistant', content: [{ type: 'text', text }] })
const candidate = (text: string, code?: string): Message => ({ role: 'user', content: [{ type: 'text', text }, ...(code ? [{ type: 'text' as const, text: `<editor>\n${code}\n</editor>` }] : [])] })

const question = (line: string) => `function Question({ question }: { question: QuestionData }) {
  ${line}
  return (
    <fieldset>
      <legend>{question.text}</legend>
      {answers.map((answer) => <Choice key={answer.id} answer={answer} />)}
    </fieldset>
  )
}`
const RANDOM = question('const answers = shuffle(question.answers)')
const KEPT = question('const [answers] = useState(() => shuffle(question.answers))')
const KEYED = `${KEPT}

function Quiz({ questions }: { questions: QuestionData[] }) {
  const [at, setAt] = useState(0)
  const question = questions[at]
  return (
    <>
      <Question key={question.id} question={question} />
      <button onClick={() => setAt(at + 1)}>Next</button>
    </>
  )
}`

export const CALL: Message[] = [
  rishi('Hello, hello! I am Rishi, and we will build something together today. But first, tell me a little about yourself.'),
  candidate('Hi Rishi. I have built frontends for five years, mostly with React. Right now I look after the checkout of a shop for school books. Last year I split it from one long page into steps.'),
  rishi('Achha, the checkout. And what got worse when you split it?'),
  candidate('Going back. Every step had its own state, so people lost what they had typed. I moved the state above the steps, and then it stayed.'),
  rishi(`Okay, makes sense. Chalo, so let's build a quiz for a driving school. People practise for the theory test on their phones, one question at a time. The answers are mixed, so that nobody learns "always the second one". What do you want to know before you start?
<task>
**A quiz for a driving school**
People practise for the theory test on their phones. One question at a time, with four answers.
- The answers come in a random order
- Nothing moves while somebody reads
- The next question gets a new order
</task>`),
  candidate('If somebody reloads the page, do they have to see the answers in the same order as before?'),
  rishi(`Not for now. After a reload, a new order is fine.
<asked>
The same order after a reload? Not needed for now.
</asked>`),
  candidate('Okay. Then I start with the simplest version, and shuffle the answers while the question renders.', RANDOM),
  rishi('There is a clock above the question, and it renders this component again every second. What do people see?'),
  candidate('Oh. The answers jump every second, because I shuffle on every render. The order has to be made once, and then kept. So it belongs into state.', KEPT),
  rishi('Theek hai. Now they press Next. What happens, step by step?'),
  candidate('The quiz renders Question with the next question. But for React it is the same component in the same place, so it keeps the state, and they would see the old answers below the new question. With the id of the question as the key, React throws the old one away and starts fresh.', KEYED),
  rishi('Hmm. Why not useMemo, with the question as its dependency? One line, and no key.'),
  candidate('That works until React has a reason to forget the memo, and then the answers move while somebody reads. A memo makes things faster. The order is something I have to keep, so it stays in state.'),
  rishi(`Okay, one thing changes. A teacher helps on the phone, and has the same question in front of them. So now both have to see the same order, also after a reload.
<change>
A learner and their teacher see the same order, on both phones, and after a reload
</change>`),
  candidate('Then it cannot be random any more. I would calculate the order from the id of the learner and the id of the question. The same two ids always give the same order, and there is nothing to save or to send.'),
  rishi('And tomorrow, the school adds a fifth answer to that question. What breaks?'),
  candidate('Hmm. Then the whole order is a different one. That is fine between two tests, but not in the middle of one. I am not sure how I would solve that.'),
  rishi('Theek hai. One minute left, so what would you like to know from me?'),
  candidate('What is the hardest thing for your team at the moment?'),
  rishi('Old phones, arre. Many of our learners have one, so we fight for every kilobyte. Thank you for your time. Your report comes next.'),
]

export const REPORT: Report = {
  verdict: 'Pass',
  summary: 'This call would take you to the next round at this level. You saw at once why the answers jump, and you explained the key and the memo by how React works, not by a rule. What kept it from a strong pass is the end: you had the right idea for two phones, but you never wrote it down, and you had no answer for a question that changes.',
  scores: {
    correctness: { score: '4', why: 'State and key were right, and so was the reason against `useMemo`. The first version jumped, but the question about the clock was all you needed.' },
    depth: { score: '4', why: 'You explained why React keeps the state when only the question changes: “the same component in the same place”.' },
    problemSolving: { score: '3', why: 'You asked about the reload before you wrote a line, and exactly that changed later. But then you stopped at “I am not sure”, where a small example would have shown the way.' },
    communication: { score: '4', why: 'Short answers in a clear order: what people see, why, and what you do about it.' },
  },
  introduction: {
    strong: 'The story about going back in the checkout: what went wrong, why, and what you changed.',
    leaveOut: '“Mostly with React”. Nearly everybody says that, and your first sentence should make them curious.',
    better: 'I look after the checkout of a shop for school books. Last year I split it from one long page into steps, and suddenly people lost what they had typed when they went back. Every step had its own state, so I moved it above the steps, and then it stayed. I have built frontends for five years.',
  },
  sheet: [
    { line: 'The answers come in a random order', result: 'met', moment: 'At minute 5, your first version shuffled them.' },
    { line: 'Nothing moves while somebody reads', result: 'met', moment: 'At minute 5 they still jumped with every tick of the clock. At minute 6 you moved the order into state, and said why.' },
    { line: 'The next question gets a new order', result: 'met', moment: 'At minute 7, with the id of the question as the `key`.' },
    { line: 'The same order on both phones, and after a reload', result: 'partly', moment: 'At minute 10 you wanted to calculate it from two ids. You did not say how, and a new answer would have mixed everything again.' },
  ],
  questions: [
    {
      question: 'What do people see when a clock renders the question again every second?',
      said: 'The answers jump, because the shuffle runs on every render. The order belongs into state.',
      good: 'You started with what people see, and then gave the reason.',
      missing: '',
      better: 'Rendering has to give the same result for the same props, and a shuffle does not. So I make the order once, in the initial state, and every other render only reads it.',
    },
    {
      question: 'Why not `useMemo`, with the question as its dependency?',
      said: 'React can have a reason to forget a memo, and then the answers move.',
      good: 'You know what a memo promises, and what it does not.',
      missing: 'An example of such a reason.',
      better: '`useMemo` is there for speed. React may drop the value if it has a reason, so my code has to be right without it. This order must never change while somebody reads. That makes it state, and not a memo.',
    },
    {
      question: 'The order is calculated from two ids, and the school adds a fifth answer. What breaks?',
      said: 'The whole order changes, and that hurts in the middle of a test.',
      good: 'You found the problem yourself.',
      missing: 'A way out.',
      better: 'I give every answer a number of its own, a hash of the ids of the learner, the question and the answer, and sort by it. A new answer takes its place between the others, and their order stays.',
    },
  ],
  work: 'You said that you begin with the simplest version, and then changed one line at a time, so it was easy to follow you. You never wrote code for the last requirement, although there was time left.',
  missed: [{ concept: 'A mixed order that one can repeat', explanation: '`Math.random` takes no seed, so you can never ask it for the same order again. A hash turns ids into a number that looks just as random, and it is the same on every phone.' }],
  improve: ['Write a function that sorts answers by a hash of three ids. Then add an answer, and check that the others keep their order.', 'When you are not sure, try it out loud with three answers. That shows more than “I am not sure”.'],
  revise: [
    { topic: 'Render and commit', why: 'What starts a render, and how far it spreads.', link: '/react/chapters/rendering' },
    { topic: 'Resetting state', why: 'When React keeps state, and how a key throws it away.', link: '/react/chapters/reset-state' },
  ],
}
