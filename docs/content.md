# Writing exercises

Every exercise is a folder: `src/tracks/<track>/<kind>/<slug>/`. As soon as it is there, the app shows it. Only the path of the topic needs a word from you: at which station does it help most?

| Kind | What it is | Files next to `brief.ts` |
| --- | --- | --- |
| `problems` | One file of JavaScript with checks | `starter.js`, `solution.js`, `tests.js`, `scene.tsx` |
| `apps` | A small React app with several files | `starter/`, `solution/`, `tests.js`, `scene.tsx` |
| `pages` | A page with a complaint. You repair its CSS | `starter/page.html`, `starter/styles.css`, `solution/styles.css`, `tests.js`, `scene.tsx` |
| `incidents` | Something is broken for real people. You find out why, and repair it | `starter/`, `solution/`, `tests.js`, `scene.tsx` |
| `chapters` | A lesson, a lab and interview questions | `learn.md`, `before/`, `after/`, `check.js` |
| `concepts` | One idea, in about 20 minutes: a lesson, a model that you can break, and three questions | `learn.md`, `simulate.ts` and `simulate.test.ts`, `Stage.tsx`, `scene.tsx` |
| `designs` | A big frontend, in five steps | `learn.md`, `simulate.ts` and `simulate.test.ts`, `Stage.tsx`, `starter/`, `solution/`, `tests.js`, `scene.tsx` |
| `playgrounds` | An idea that you can touch | `Page.tsx` and whatever it needs |
| `videos` | A series on YouTube | nothing |

The types in `src/kinds/<kind>/index.ts` say what every field of a `brief.ts` means. The questions of "Output-based magic" and "Rapid fire" need no folder. They stand in `output.md` and `questions.md` of the topic.

**For every kind:**

- The **slug** is the name of the folder. It must be unique in the whole app, and it must never change, because progress is saved by it. Slugs of React apps start with `react-`, those of pages with `css-`, those of incidents with `incident-`, and those of lessons about one idea with `concept-`.
- **`order`** counts from 1 inside one kind of one track, without gaps. In a course it counts inside its `part`. To put something in the middle, move the others up.
- **The path.** Put the slug into `src/tracks/<track>/path.ts`, at the station where it fits. A station is one idea: first what teaches it, then what to do with it. A test fails until every exercise stands there exactly once.
- **`roles`** are only for an exercise that not everybody needs who learns the topic. A design always has them, because "System design" belongs to frontends and to backends.
- **`[[slug]]`** in a text becomes a link to another exercise. For a chapter it shows the number, so "see chapter [[forms]]" is right even after the chapters have moved. Never write such a number yourself.
- Run `pnpm test` at the end. It runs your solution, your starter and your examples.

**Where it appears.** Every topic has the same tabs, and the kind decides which one is right. What you do comes first, because that is what this site is for. What teaches it comes after:

| Tab | What is in it |
| --- | --- |
| Practice | `problems`, `apps`, `pages` and `incidents` up to "Intermediate", the simulators and apps of `designs`, and the ones of `concepts` as "Small experiments" |
| Output-based magic | the questions in `output.md`: what does this code print, or draw? |
| Advanced practice | the same kinds with the level "Advanced", the whiteboard and the interview of `designs` |
| Rapid fire | the `questions` of all chapters, concepts and designs, and `questions.md` |
| Path | everything, in the order in which one learns it (`path.ts`) |
| Watch | `videos`, as folders |
| Learn | `chapters`, `concepts`, `playgrounds`, the lessons of `designs` |
| Solved examples | the finished board and the finished app of `designs`, each below a cover |

A link to a good page elsewhere needs no folder. It is one line in `resources` in `track.ts`, with the tab where it belongs.

## What makes a good exercise

1. **It begins with a situation, not with a topic.** Somebody has a problem that costs time, money or trust: a late answer, a double payment, an angry customer. The topic only appears in `concepts`.
2. **One idea is hard, not ten.** A reader should be able to say afterwards what they learned.
3. **The twist comes from the business.** The first version works, and then real life changes one thing that breaks an easy solution.
4. **It says everything that is checked.** Hidden checks look at stated requirements in ways that people forget. They never test a surprise.
5. **It gives nothing away.** Title, setting and picture show the problem, never the solution. Search engines and chats show the title, the setting and the first of the `concepts` to everybody, so put the word first that people would search for. For the same reason, a setting has at most about 150 letters.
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
- **A check never bets on speed.** In Safari, a click of a check takes about 100 ms, and no timer in the frame is faster than 25 ms. Wait with `findBy…` or `waitFor`, or let a pretend answer come when the check says so, and not after 30 ms.
- **Browsers have their own words**: errors, `Intl` ("am" or "AM"), and properties for new attributes. Read an attribute with `getAttribute`.

Apps can use React, React Router, Redux Toolkit, Zustand and Tailwind classes.

## A broken page

Somebody complains about a page, and only its CSS can be changed. The brief is the one of an app, with `locked: ['page.html']` and the type `PageBrief` from `@/kinds/pages`. `page.html` has only what stands in the `body`. There is no Tailwind and no JavaScript.

- **The complaint must be visible at once**, in the window that people see first, which is about 400 pixels wide. If it needs another width, the story says so, and they find it with the slider.
- `screen` appears as "What the checks measure". It names the classes that they look for, and what they measure.
- One cause is a lesson. Several causes that look the same are an exercise. A repair that only hides the symptom must fail.

`tests.js` measures what the browser has really drawn:

```js
test('the price is inside its card, on every screen', async () => {
  for (const pixels of [280, 1000]) {
    await width(pixels)
    mount()
    expect(Math.round(box('.item').right - box('.price').right), 'pixels to the edge').toBe(12)
  }
})
```

- `mount()` starts the page again, at its top. `mount({ 'styles.css': … })` does it with another version of a file, and `files` has what somebody has written.
- `await width(pixels)` makes the window as wide as a phone or a computer, from 280 to 1000. Set it in every check that measures something, because everybody has another preview.
- `box(selector)` is where something is and how large, `look(selector, 'color')` is what the browser has worked out, and `onTop(selector)` says whether a click would reach it.
- `sleep`, `rejection` and `expect` work as in a problem. A check has five seconds.
- **Several good repairs must pass.** Measure the result, and never look for a certain property, unless the brief asks for it. Allow one pixel of difference, for windows from 250 to 1200 pixels high and for wider fonts, such as Verdana.
- `pnpm exec vitest run --project 'pages-*'` runs them in the Chrome of your computer, because the pretend browser of the other tests knows no layout. Without Chrome they are skipped, so don't take a skipped test for a good one. The pipeline never skips them.

## An incident

Something worked, and now it does not, or not for everybody. People get messages, a log and the code, but no task that says what to build. They make it happen, say what it was, repair it, and write down how it never comes back.

It is an app that is broken. With an `App.tsx` it is a React app. In a topic without React, `index.js` fills the element `#root`, and the files import each other with their full names (`./api.js`). On top of the brief of an app, `IncidentBrief` from `@/kinds/incidents` has:

| Field | What it is |
| --- | --- |
| `reports` | Messages with a name and a time. The first one complains, and one of them seems to contradict it |
| `log` | Lines such as `11:05:00 WARN GET /rooms: 1,120 requests a second from 28 open pages` |
| `suspects` | Four short names of causes. One is `guilty`. `why` says what speaks for or against it |
| `report` | An interview question: how does it never come back? With a strong answer, in paragraphs |

- **One can make it happen in the preview**, and `problem` says how, step by step. If it needs a slow network or a whole day, a locked file plays that, and quicker than in real life.
- **The evidence is enough.** Whoever reads all messages, the log and the code can rule out three suspects without a guess. `why` never uses anything that does not stand there.
- **The numbers fit together.** An answer takes 25 ms, so there are forty requests a second. Calculate them, or measure them.
- **Nothing names the cause** before it is found: not the title, the setting, the `concepts` (the first is always `debugging`) or the station in the path. So all incidents of a topic stand at one station.
- **The twist is what happens after the repair**: a second way into the same mistake, or something that the repair made visible.
- A repair that only hides the symptom fails, such as a reload, a longer wait or a focus that is put back by hand. Say so in `constraints`.
- `production` and `report` are about the next time: a test, an alarm, a limit, a rule. Blame nobody.

They run with the apps: `pnpm exec vitest run --project 'apps-*' -t <slug>`.

## The picture of an exercise

Problems, apps, pages and incidents have a small moving picture, `scene.tsx`. It is drawn on 240 by 120, in one colour, and shows the problem.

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

## A lesson about one idea

A concept is a small design with three steps: Learn, Simulate, Interview. It explains one idea that several designs need, such as caches or a login. So it stands before them in the path, and a design never has to explain it again.

**`learn.md`** has 600 to 1,000 words. A test compares the headings:

````md
# The idea in plain words
One paragraph: what the lesson is about.

## What goes wrong         (a situation in which somebody has misunderstood it)
## The idea: …             (with [picture] on a line of its own)
## How it works: …         (one or more)
## Choose                  (a table: You have | Take | It costs)
## Words to know
## Say it in one minute    (as one would say it on a call)
````

- The simulator and `plan` are the ones of a design. The first goal breaks something, and the last one is the sentence that somebody should remember.
- `questions` are exactly three, from "Core" to "Senior" or "Advanced". An answer sounds like somebody who has done it before, and it says what they would check.
- `sources` are the official pages that the facts come from, with their titles. The page shows them below the lesson.
- What a browser does was tried out in a browser, also if a page says it. If we have only read it, a source stands there.
- There is no `build`, `drawing` or `call`. If the idea needs an app, it is a design.

## Output-based magic

"What does this print?" is a question that every interviewer has ready. Here, nobody only reads the answer. You tap the lines in the order in which the console will print them, and then the code really runs. For CSS you choose the picture that the browser will draw, and then it draws it.

The questions stand in `src/tracks/<track>/output.md`, below the idea that they are about:

`````md
# Closures

## Three doors that close too late

[[closures-and-loops]]

What does each door say?

```js run
for (var door = 1; door <= 3; door++) {
  setTimeout(() => console.log(door))
}
```

```console
4
4
4
```

```traps
1
2
3
```

Why it is like this, in a few sentences, and what you would write instead.

### And then they ask: the next question?

Its answer.
`````

- `[[slug]]` leads to a chapter, `[Title](https://…)` to a page of the official docs. After that you can put a question. It stands above the code until it has run. You need one if the title gives the answer away.
- `` ```js run `` is a script, as on an ordinary page, so `var` and `this` behave as they do in old code. If it imports something, it is a module. `` ```tsx run `` is a complete `App.tsx`.
- **`console` says exactly what the code prints.** Lines in brackets are what somebody does: `(click "Order")`, `(type "abc")`, `(1 second later)`, `(0.5 seconds later)`. An error is one line, such as `Uncaught TypeError: …`, up to its first full stop. `…` as the last line means that it goes on like this.
- **`traps` are lines that never appear**, one for each common mistake. If the number of places gives something away, `(nothing)` in `console` is a place that stays empty, and in `traps` it is only an offer.
- Lines of code have at most 62 characters, or they do not fit next to the console.

**For CSS**, the code is one block `html` and one block `css`. Then come the pictures:

`````md
```right The button is red
look('#pay', 'background-color') === 'rgb(255, 99, 71)'
```

```wrong The button is yellow
#pay { background: gold }
```
`````

- The first line of `right` names the picture, and the code below it is true only there. It can use `box`, `look` and `onTop`, as in a broken page.
- Each `wrong` has some more CSS, which makes the page look like a common mistake. All pictures must look different, on 320 by 200 pixels.

Tests run everything and compare: the scripts, the apps with all their clicks, and the pictures in Chrome. So run the code first, and write down what it did, not what you expect. **Try the repair as well.** It is the part that people take home, and no test looks at it.

## A quick question

The questions of a chapter check whether somebody has understood it. All others stand in `src/tracks/<track>/questions.md`, below the idea that they are about. They appear in the tab "Rapid fire", and in "Quick questions" of the interview.

`````md
# Promises and time

## The question, as an interviewer asks it?

Core [[slug-of-an-exercise]]

### Answer

A strong answer, in the first person: what happens, why, and what you would do instead.

### And then they ask: the next question?

Its answer.
`````

- **The level** is `Core`, `Senior` or `Advanced`. Without one, it is advanced: for people who have worked with it for years.
- `[[slug]]` leads to the chapter that explains it, or to a problem that needs it. `[Title](https://developer.mozilla.org/en-US/docs/…)` leads to an official page. An answer never says how a problem of this site is solved.
- An answer has fewer than 150 words, so that one can say it in a minute. Only advanced ones may be longer.
- **Try every claim about behaviour**, in Node or in Chrome, before you write it down. No test does that for you.
- A block of code between the link and the answer stands next to the question. Such a question is not part of a round, because half a minute is too short for it. If the code prints something, it belongs in `output.md`.
- In a topic with chapters, their parts sort the questions. In all others the ideas do.
- The text of a question is the key under which its answer is saved, here and in `output.md`. No text may appear twice in the app, and none may change later.

## Situations for the interview

`src/features/interview/situations.ts` has at least forty situations for each round, products, and changes for the middle of a call. Every call draws one of each, and the interviewer bends them until they fit together. So a situation is no complete question, only the seed of one:

> a queue of events that reaches the server complete and in order, although the connection drops and the tab may close

- It names what people need, and one detail that makes the usual answer fail. It says neither how to solve it nor which part is hard.
- It fits to any product and to any change in the list. If it only works for a bank, leave the bank out.
- It is not an exercise of this site, because people could then prepare for it.
- It stands in the middle of a sentence: a small letter at the beginning, no full stop at the end.
- **The text is also the name under which a browser counts how often it came up.** So don't correct old ones without a reason, because a changed one counts as new.

Tests check the number, the form, and that nothing comes back before all others of its round were there.

## A series of videos

`brief.ts` holds the title, the author and the seasons. It appears as a folder, in "Watch" and in the library.

- Copy titles, lengths and the order from the original page, and never from memory. Check that the videos may play on other websites.
- A video without `ep` is an extra and does not count. The name of a season can be yours. If so, say it in a comment.
- `language: 'Hindi'` puts a small label on a video that is not in English. Use it only if the title says so, or the captions that YouTube has made for it.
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

The topic appears in the row at the top, on the start page, in the library, on the map and in the profile, for everybody who trains for one of its roles. It gets a tab for everything that it has.

**A topic that comes later** has `soon` instead of exercises: `soon: ['Puzzles: make a type say exactly what you mean']`, two to four things that will be there. Everybody sees it at the end of the row, in grey, whatever they train for. Its page says what is coming and shows the `resources`. As soon as you delete `soon`, it is a topic like the others, and then it needs exercises and a path.

**A role** is one line in `src/lib/roles.ts`. As long as it has `soon`, its plate is grey for visitors, and `soon` says what is coming.
