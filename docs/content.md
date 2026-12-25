# Writing exercises

Every exercise is a folder: `src/tracks/<track>/<kind>/<slug>/`. As soon as it is there, the app shows it. Only the path of the topic needs a word from you: at which station does it help most?

| Kind | What it is | Files next to `brief.ts` |
| --- | --- | --- |
| `problems` | One file of JavaScript with checks | `starter.js`, `solution.js`, `tests.js`, `scene.tsx` |
| `apps` | A small React app with several files | `starter/`, `solution/`, `tests.js`, `scene.tsx` |
| `chapters` | A lesson, a lab and interview questions | `learn.md`, `before/`, `after/`, `check.js` |
| `designs` | A big frontend, in five steps | `learn.md`, `simulate.ts` and `simulate.test.ts`, `Stage.tsx`, `starter/`, `solution/`, `tests.js`, `scene.tsx` |
| `playgrounds` | An idea that you can touch | `Page.tsx` and whatever it needs |
| `videos` | A series on YouTube | nothing |

The types in `src/kinds/<kind>/index.ts` say what every field of a `brief.ts` means.

**For every kind:**

- The **slug** is the name of the folder. It must be unique in the whole app, and it must never change, because progress is saved by it. Slugs of React apps start with `react-`.
- **`order`** counts from 1 inside one kind of one track, without gaps. In a course it counts inside its `part`. To put something in the middle, move the others up.
- **The path.** Put the slug into `src/tracks/<track>/path.ts`, at the station where it fits. A station is one idea: first what teaches it, then what to do with it. A test fails until every exercise stands there exactly once.
- **`roles`** are only for an exercise that not everybody needs who learns the topic. A design always has them, because "System design" belongs to frontends and to backends.
- **`[[slug]]`** in a text becomes a link to another exercise. For a chapter it shows the number, so "see chapter [[forms]]" is right even after the chapters have moved. Never write such a number yourself.
- Run `pnpm test` at the end. It runs your solution, your starter and your examples.

**Where it appears.** Every topic has the same tabs, and the kind decides which one is right:

| Tab | What is in it |
| --- | --- |
| Path | everything, in the order in which one learns it (`path.ts`) |
| Watch | `videos`, as folders |
| Learn | `chapters`, `playgrounds`, the lessons of `designs` |
| Solved examples | the finished board and the finished app of `designs`, each below a cover |
| Practice | `problems` and `apps` up to "Intermediate", the simulators and apps of `designs` |
| Advanced practice | `problems` and `apps` with the level "Advanced", the whiteboard and the interview of `designs` |
| Rapid fire | the `questions` of all chapters and designs, and `questions.md` |

A link to a good page elsewhere needs no folder. It is one line in `resources` in `track.ts`, with the tab where it belongs.

## What makes a good exercise

1. **It begins with a situation, not with a topic.** Somebody has a problem that costs time, money or trust: a late answer, a double payment, an angry customer. The topic only appears in `concepts`.
2. **One idea is hard, not ten.** A reader should be able to say afterwards what they learned.
3. **The twist comes from the business.** The first version works, and then real life changes one thing that breaks an easy solution.
4. **It says everything that is checked.** Hidden checks look at stated requirements in ways that people forget. They never test a surprise.
5. **It gives nothing away.** Title, setting and picture show the problem, never the solution.
6. **It is honest about its limits.** `tradeoffs` say when another way is better, and `production` what real code needs on top.

Use short sentences and simple words. Names and places can come from anywhere, but keep one story per exercise.

## A problem

`brief.ts`:

```ts
import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 32,
  title: 'The list that lied',             // tells a story
  setting: 'One sentence for the note.',   // the situation, for the list
  difficulty: 'Intermediate',              // Refresher, Intermediate, Advanced
  minutes: 40,
  concepts: ['closures', 'timers'],        // two or three, in the words of other exercises
  exports: ['debounce'],                   // the names that starter.js must define
  story: ['Two or three short paragraphs.'],
  problem: 'What goes wrong, in one or two sentences.',
  api: `debounce(fn, wait)  // returns a function`,
  example: `const search = debounce(log, 300)\nsearch('a')`,
  requirements: ['Every behaviour that the checks of stage 1 look at.'],
  constraints: ['No libraries.'],
  edgeCases: ['A question that makes the reader think. Not the answer.'],
  twist: { story: 'What happened next.', requirements: ['What stage 2 checks.'] },
  // Only shown after solving, or after giving up:
  discovery: ['The idea behind it.'],
  tradeoffs: ['When something else is better.'],
  production: ['What real code needs on top.'],
  interview: ['Questions to answer out loud.'],
} satisfies ProblemBrief
```

`tests.js` runs in a worker, together with the names in `exports`:

```js
test('waits until typing stops', async () => {
  const calls = []
  const search = debounce((text) => calls.push(text), 40)
  search('h'); search('he')
  await sleep(80)
  expect(calls, 'calls').toEqual(['he'])
})

test('works for two fields at once', () => { … }, { hidden: true })
test('can be cancelled', () => { … }, { stage: 2 })
```

- **Four kinds of checks are needed:** visible and hidden ones, in stage 1 and in stage 2. A hidden check that fails only says "Hidden check failed", so its requirement must be easy to find in the brief.
- **There is** `test`, `sleep(ms)`, `rejection(promise)`, which gives the reason of a rejected promise, and `expect(value, 'name of the value')` with `toBe`, `toEqual`, `toBeAtLeast` and `toBeAtMost`. The name makes the message readable: "Expected calls to equal …".
- **A check has one second.** Keep delays short, but not under 20 ms, and leave some room, because phones are slow.
- Check behaviour, not code. Several good solutions must pass.

`starter.js` defines every name in `exports` and fails at least one check. `solution.js` is what a careful colleague would write, with comments only where the reason is not obvious.

## An app

The brief is the same, without `api`, `example` and `exports`, but with two other fields:

- `screen`: every role, label and text that the checks look for. Whatever belongs to the twist stands in the twist.
- `locked`: starter files that nobody can edit, such as a pretend server. In `solution/`, they only re-export the starter: `export * from '../starter/api'`.

`tests.js` has the same functions as above, five seconds for each check, and:

- `mount()` starts the app from scratch. `mount({ 'api.ts': { login } })` replaces what a file exports.
- `screen`, `within`, `waitFor`, `fireEvent` and `user` from [Testing Library](https://testing-library.com/docs/queries/about/). Find things the way a person does: by role, label and text.
- `files` is the code itself, for the few rules that no behaviour can show.

Apps can use React, React Router, Redux Toolkit, Zustand and Tailwind classes.

## The picture of an exercise

Problems and apps have a small moving picture, `scene.tsx`. It is drawn on 240 by 120, in one colour, and shows the problem.

```tsx
import { delay, range } from '@/design/timing'

export default (
  <>
    {range(5).map((i) => <circle key={i} cx="34" cy={20 + i * 20} r="4" className="fly" style={delay(i * 0.1, { '--x': '112px', '--y': '0px' })} />)}
    <rect x="160" y="20" width="24" height="80" rx="6" className="blink" />
  </>
)
```

- `fly` moves something by `--x` and `--y` and lets it disappear. `blink` lights up. `grow` gets wider from the left. `expire` empties a circle with `pathLength="1"`.
- Use `currentColor`, which is the default, and `opacity` for what is less important. Three to eight shapes are enough.

## A chapter

A chapter is one idea of a course, and a course is one long story. In React, that is Dabba, a company that sells home-cooked lunches and grows from two people to three cities.

**`learn.md` teaches.** It has to work for somebody who meets the idea for the first time.

````md
# The concept, as people say it

One or two sentences: what it is, and why it is worth ten minutes.

## The concept
## What you will learn
## In plain JavaScript        (or "Without …")
## How React solves it        (or "How Redux solves it")
## … as many steps as the idea needs, each with one thought
## When it goes wrong
## Words to know
## Try it yourself
## Recap
````

- A lesson has 1,000 to 1,900 words, code included. If you need more, it is two chapters.
- Simple words come first, and the term follows: "you describe the result, not the steps. This is called **declarative**."
- Be fair to plain JavaScript. Say what it can do, and where it starts to hurt.
- **Examples run.** A block that begins with `` ```tsx run `` is a complete `App.tsx`, and `` ```js run `` is plain JavaScript that fills `#root`. Both get a button that opens them in the lab. The first example is plain JavaScript. A block with only `` ```tsx `` is an extract, which does not run.
- Examples need no class names and no styles, because the lab styles plain elements. For a few helpers, see `src/lab/demo.css`.
- The lab renders without Strict Mode, so each line appears in its console once. It knows `console.time`, too. Say "about" before every number that depends on the computer.
- `[picture]` on a line of its own places the moving picture of the brief. Every chapter has exactly one.
- A list in which every item begins with `**Term**` becomes a table of labels. "When it goes wrong" and "Words to know" use it.
- Take facts from the [official docs](https://react.dev), and try every claim about behaviour before you write it down.

**`brief.ts` brings the story, the picture and the interview**, and the lab lies next to it:

- `before/` is the code with the problem, `after/` is one good answer, and `check.js` tells the two apart. It uses the same functions as the checks of an app.
- `predict` asks what will happen before the reader runs the code.
- `visual` is the picture, as plain data. There are five: `steps` (things move between places), `tree` (what renders after an event), `timeline` (work over time), `folders` (the same files, sorted in different ways) and `life` (what runs when something appears, changes and goes).
- `questions` are asked in the drill, too. `a` is a strong answer that takes 20 to 40 seconds to say. No question may appear twice in the app.
- `docs` are paths from `src/features/docs/docs.ts`, and `practice` are slugs of problems and apps that use the idea.
- `part` and `order` decide the place in the course. The parts themselves stand in `track.ts`.

## A design

A design is one big frontend. Somebody calls with a problem, and the reader finds the answer in five steps:

| Step | Made of |
| --- | --- |
| Learn | `learn.md`, and `plan` in the brief, a picture of the whole design |
| Simulate | `simulate.ts` and `Stage.tsx` |
| Build | `starter/`, `solution/`, `tests.js`, and `build` in the brief. It is an app like any other |
| Draw | `drawing` in the brief, and `plan` once more, as "A strong board" |
| Interview | `questions` and `call` in the brief |

Without `build` there are four steps. Only the introduction does that (`design-interview`). `roles: ['frontend']` in the brief says who it is for.

**`learn.md` follows an interview.** The introduction explains the seven stops, and all other designs have the same headings. A test compares them:

````md
# The title, which tells a story
One or two paragraphs: what is hard about it.

## The call
## Ask: …                  (a table: You ask | They say | So)
## Count: …                (every number is calculated in front of the reader)
## Draw: …                 (with [picture] on a line of its own)
## Follow: …               (one click through all boxes)
## Dig: …                  (one or more, the hard parts)
## Break: …
## Close: …                (a table: Decision | It costs | I would change it if)
## Words to know
## Say it in one minute
````

- 1,600 to 2,000 words, and one to three examples that run, as in a chapter. They have no top-level `await`, and they show something at once.
- A decision is never "best practice". The text says what it costs, and when another one would be better.
- Real numbers have a source, and invented ones say that they are invented.

**`plan`** is plain data: boxes and arrows on 640 by 344. A box is 58 high, so rows at 24, 154 and 284 leave room for the words on the arrows. Its words must answer every question of the checklist in `drawing`. A test compares them, and `words` is the pattern for it.

**The simulator** is a small model that works out a whole run at once. Then one can move through its time, compare two settings, and test it like any other function:

```ts
import { simulation, type StageProps } from '@/kinds/designs/simulation'

const it = simulation({
  knobs: {
    pause: { label: 'Waits after a letter', value: 0, from: 0, to: 600, step: 50, show: (ms) => `${ms} ms` },
    way: { label: 'New messages', value: 'ask', options: { ask: 'Ask again', line: 'An open line' } },
    cache: { label: 'Keeps old answers', value: false },
  },
  run: (settings) => ({ end: 9000, requests: [ /* … */ ] }),
  pace: 1000,                                  // so much of its time is one second of yours
  clock: (t) => `${(t / 1000).toFixed(1)} s`,
  meters: [{ label: 'Requests', at: (run, t) => 0, limit: { over: 20, what: 'The server gives up.' } }],
  goals: {
    calm: { task: 'What to reach, but not how.', why: 'What one can learn from it.', reached: (run, t, settings) => false },
  },
  moments: (run) => [{ at: 1200, name: 'the first answer' }],
  model: 'What the model assumes, what is invented, and what it leaves out.',
})
export default it
export type Props = StageProps<typeof it>
```

- The same settings always give the same run. For chance there is `luck(seed)`.
- **Three goals.** Nobody has one at the start, and each can be reached. `simulate.test.ts` proves it with `proves(it, { calm: { pause: 200 } })`, and also checks what the lesson says about the model.
- **No setting may be the best for everything.** If "all knobs to the right" wins, there is nothing to decide.
- `Stage.tsx` draws one moment on 600 by 400, with the parts from `src/design/stage.tsx`. It has no state, and gets `run`, `t` and `settings`.

**`call`** is the problem for the mock interview, as a product manager would tell it. It goes to the AI, so it says neither what is hard nor what the answer is.

**Solved examples.** The page behind `?step=solution` shows the finished board, the running solution and the explanations of `build`. It takes everything from the brief, so there is nothing to write for it. It is the only place where a solution is open before somebody has solved the exercise, and it has a cover that says so.

## An advanced question

The questions of a chapter check whether somebody has understood it. The hard ones, for people who have worked with it for years, stand together in `src/tracks/<track>/questions.md`. They appear in "Quick questions" of the interview and in the tab "Rapid fire", on the level "Advanced". Questions with code are not part of a round, because half a minute is too short for them.

`````md
## The question, as an interviewer asks it?

[[slug-of-the-chapter]]

```tsx run
// a complete App.tsx, if there is something to see. Otherwise leave it out.
```

### Answer

```console
render 0
(click "Order")
render 20
```

A strong answer, in the first person: what happens, why, and what you would do instead.

### And then they ask: the next question?

Its answer.
`````

- The code stands next to the question. After somebody has turned the note over, it runs in the lab.
- **A `console` block says exactly what the code prints.** Lines in brackets are what somebody does: `(click "Order")`, `(type "abc")`, `(1 second later)`, `(0.5 seconds later)`. An error is one line, such as `Uncaught TypeError: …`, up to its first full stop. `…` as the last line means that it goes on like this.
- `src/features/questions/questions.test.ts` does all that and compares. So run the code first, and write down what it did, not what you expect.
- **Try the repair as well.** It is the part that people take home, and no test looks at it.
- The text of a question is the key under which its answer is saved. Do not change it later.

## A series of videos

`brief.ts` holds the title, the author and the seasons. It appears as a folder, in "Watch" and in the library.

- Copy titles, lengths and the order from the original page, and never from memory. Check that the videos may play on other websites.
- A video without `ep` is an extra and does not count. The name of a season can be yours. If so, say it in a comment.
- `language: 'Hindi'` puts a small label on a video that is not in English. Use it only if the title says so.
- `roles` decide for whom the folder is.
- The path takes the videos that fit to a station, not all of them: `steps: ['namaste-javascript/1-6', 'translator']`. The numbers count through all seasons, without the extras.

## A new topic

Create `src/tracks/<track>/track.ts`:

```ts
import type { Track } from '@/lib/registry'

export default {
  title: 'AI learning',
  order: 8,                               // its place in the row, between the others
  roles: ['frontend', 'backend'],         // who needs it
  colour: 'teal',                         // yellow, blue, pink, green, violet, orange, teal
  promise: 'What you can do after it, in one sentence.',
  doodle: ['M20 20h60v40h-60z'],          // the lines of a drawing in ink, on 200 by 110
  parts: [{ title: 'First steps', stage: 'Where the story is.' }],   // only for a course with chapters
  // Links to good pages elsewhere. `to` can also be a page of this app, such as '/docs'.
  resources: [{ tab: 'learn', title: 'The guide', about: 'What it is good for.', to: 'https://…' }],
} satisfies Track
```

Then put exercises next to it, in the folder of their kind, and write the path, `src/tracks/<track>/path.ts`:

```ts
import type { Station } from '@/lib/path'

export default [
  { title: 'What a model does', steps: ['good-series/1-3', 'ai-tokens'] },
] satisfies Station[]
```

- Three to eight steps make a good station. Its title says what one understands afterwards, and not the name of a chapter.
- The first station must work for somebody who has never seen the topic. What everybody needs comes early, the hard things come late.

The topic appears in the row at the top, on the start page, in the library, on the map and in the profile, for everybody who trains for one of its roles. It gets a tab for everything that it has. With only `resources`, it says that the exercises are on their way.

**A role** is one line in `src/lib/roles.ts`. As long as it has `soon`, its plate is grey for visitors, and `soon` says what is coming.
