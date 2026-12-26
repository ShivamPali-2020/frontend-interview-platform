# How Engineering Gym is built

One idea explains most of the code: **a track is a topic, and a kind is a type of exercise.** JavaScript and React are tracks. Problems, apps and chapters are kinds. Every exercise is a folder at the place where the two meet, and the app finds it by itself.

```
src/tracks/<track>/track.ts          name, roles, colour, order, one sentence, a drawing
src/tracks/<track>/path.ts           in which order one learns it
src/tracks/<track>/<kind>/<slug>/    one exercise: brief.ts and its files
src/kinds/<kind>/                    how all exercises of this type look, run and count as done
```

So a new topic needs no change in the app, and neither does a new exercise. Only a new *type* of exercise is code.

## What a visitor sees

| Place | What is in it |
| --- | --- |
| Today `/` | Something to solve now, your paths, and a button to "The whole board" (`/map`). The first visit gets a page of its own (`Welcome.tsx`), with exercises to try at once |
| A topic `/<track>` | Practice, Output-based magic, Advanced practice, Rapid fire, Path, Watch, Learn, Solved examples |
| Interview `/interview` | Mock interview, Quick questions, Interview day, With a friend. The last two only say what is coming. `?round=`, `?design=` and `?defend=` open the room in front of a call, and `/interview/example` plays one ([ai.md](ai.md#the-interview)) |
| Library `/library` | All playlists, the official docs, your own links, and the people we thank |
| Support `/support` | Ways to help the site, with money or without. What people gave stands on the wall with their name. Below is a form to write to us, and the answers appear there, too |
| Front desk `/admin` | Only for the team: numbers, messages, people, switches ([backend.md](backend.md#the-front-desk)). For everybody else, this page does not exist |

**Practice comes first, everywhere.** It is what this site has and others do not. Who would rather learn first finds the way to the path next to it.

**Every page has a name** in `src/lib/pages.ts`: for the tab of the browser, for the numbers of the front desk, and for the file that search engines and chats read ([deploy.md](deploy.md#search-engines-and-links-in-a-chat)). Topics and exercises have theirs from their cards. A page of its own needs a line there.

Three places stand in the bar at the top. **The topics hang below it, so that everybody sees at once what there is to learn.** Topics that come later hang at the end, in grey. A page with `data-full` fills the window and hides that row. In CSS, `full:` is the variant for it.

**On every page below a place or a topic, the bar begins with the way back**, such as "← JavaScript · Advanced". It comes by itself (`src/lib/wayBack.ts`), so a page needs no link of its own for it:

- It leads to the page where you chose this one, and to the old place on it. A lesson has its open tab in the address (`?step=`), and its sheet remembers how far you have read (`Page` in `src/design/Lesson.tsx`).
- Who follows a link in a lesson gets back to that lesson. After "Next: …", it is still the list, and not every exercise before. Such a link needs `state={NEXT}`.
- All pages of the docs count as one, and so do the lobby, a call and its report.
- Who comes from outside gets to the tab where the exercise stands.
- Nothing is saved for it. The browser itself says which pages came before (`window.navigation`), also after a reload. For an old browser that cannot, the app remembers them until the next reload, and opens the page at its top.

## Folders

| Folder | What is in it |
| --- | --- |
| `src/app/` | Start, routes, the frame around each page, Today and the first visit, the page of a topic |
| `src/tracks/` | The content |
| `src/kinds/` | One folder for each type of exercise |
| `src/features/` | Parts that belong to no single exercise: `path`, `output`, `questions`, `interview`, `library`, `ai`, `map`, `profile`, `account`, `partners`, `docs`, `support`, `news` (the note at the entrance), `admin` |
| `src/lab/` | The editors, the live preview and the results. `Lab.tsx` puts them together for lessons and questions. `lab/frame/` runs inside the locked frame |
| `src/design/` | Colours, sticky notes, drawings, motion |
| `src/lib/` | The local database, the way to the server, the registry, roles, paths, progress, today's plan, reading `learn.md` |
| `server/` | Signing in, progress on every device, partners, the way to an AI ([backend.md](backend.md)) |
| `build/` | What runs during the build, in the dev server and in the tests |
| `public/` | Files that go online as they are, and the rules for browsers ([deploy.md](deploy.md)) |

`@/` stands for `src/`. Nothing imports from `app`, and `lib` imports only types from the others. Content uses the types of its kind, and drawings and motion from `design`.

## From a folder to a page

1. `build/cards.ts` is a small Vite plugin. For every `brief.ts` it makes a **card**: title, level, minutes, and little else. `card.ts` of the kind decides what goes on it. All cards together are part of the start page, so they have to stay small. A test checks that.
2. `src/lib/registry.ts` collects all tracks, kinds and cards. The row of topics, the start page, the library, the map, the profile and the page of a topic are built from these lists. `src/app/newTrack.test.tsx` proves that a new track appears in all of them.
3. When you open an exercise, `src/app/main.tsx` finds its card by the address and shows the `Page` of its kind.
4. That page loads the rest of the folder with `src/lib/content.ts`: story, starter, checks. **Solutions load separately**, and only when you may see them: after you have solved the exercise or given up, or when you lift the cover of a solved example.

The start page needs about 249 kB (zipped, without fonts), and it must stay below 250 kB. The editor, the whiteboard, the interview, the page of a topic, every single exercise and each small picture (`scene.tsx`) load when they are shown. If it gets too heavy, look at the lists of videos: they are almost half of all cards.

A kind (`src/kinds/<kind>/index.ts`) says:

```ts
export default {
  title: 'Problems',          // the heading on the page of a track
  order: 2,                   // its position there
  about: 'One file of …',     // one sentence below the heading
  unit: 'problem',            // what one of them is called: "31 problems"
  verb: 'Solve',
  teaches: false,             // whether it stands in a path before what you do
  places: byLevel,            // the tabs where it appears
  progress: solving,          // from saved data to { label, started, open, done, due }
  Page: lazy(() => import('./Problem')),
} satisfies Kind
```

Apps, broken pages, incidents and the app of a design share one page, `src/kinds/apps/Build.tsx`, with the files, the preview and the checks. An incident gives it two more parts: the evidence before the requirements, and the report after the discovery.

A lesson about one idea (`concepts`) is a small design. It has the card, the page and the simulator of `src/kinds/designs/`, and three steps instead of five. `drawing`, `build` and `call` are missing in its brief, and the page leaves out what belongs to them.

## Roles

A **role** is what somebody trains for: frontend, backend or testing. People put one or several on a bar, as plates (`src/design/Barbell.tsx`). Frontend and backend together are "Full stack". The rules are in `src/lib/roles.ts`.

- `roles` in `track.ts` says who needs a topic. A topic that several roles share appears once, and its progress counts for all of them.
- A topic with `soon` is not there yet. Everybody sees it, whatever is on the bar, but it belongs to no plan, no path and no count. Its page says what is coming.
- An exercise names `roles` only if it is not for everybody who learns the topic, such as a design for frontends.
- **A plate filters, it never locks.** Every address opens, whatever is on the bar. A topic of another role then hangs in the row for as long as it is open, and shows everything that it has.
- A role with `soon` is not complete. Online, its plate is grey and says what is coming. With `pnpm dev` you can load all plates. To open a role to everybody, delete its `soon`.
- `/?train=backend` puts a plate on the bar, for example for a link in a group.

## The path of a topic

`path.ts` is a list of stations, and a station is a list of steps. A step is the slug of an exercise, or videos of a series: `namaste-javascript/7`, `namaste-javascript/1-6`. `src/lib/path.ts` adds your progress and finds the next step: what you have started, or else the first one that is open.

- What `teaches` comes first in a station, and stands in a list. The rest are notes. With `step`, a kind turns one exercise into many steps, as the series do with their videos.
- "I know this" skips a step. That is saved as a setting, and never counts as done.
- Today's plan begins with something to solve: the next step that does not teach (`task`). The next step of the path stands behind it (`src/lib/today.ts`). After an exercise or a video, `GoOn` offers what follows on the path.
- A test makes sure that every exercise of a topic stands in its path exactly once. From a series, take the videos that fit.

## The tabs of a topic

Every topic has the same tabs in the same order: first what you do, then what teaches it. They stand in `src/lib/tabs.ts`, and `/<track>/<tab>` is the address of one. `/<track>` opens the first, which is Practice.

- **A kind says where its exercises belong**, in `places`. Chapters go to Learn. Problems, apps, broken pages and incidents go to Practice, or to Advanced practice if their level is "Advanced" (`byLevel`).
- **An exercise can be in several tabs.** A design has its lesson in Learn, the simulator and the app in Practice, and the whiteboard and the interview in Advanced practice. A concept is in Learn, and its simulator is also one of the "Small experiments" in Practice. `steps` names them, and the note opens at the first one that is not done.
- **Output-based magic** plays the questions of `output.md` (`src/features/output/`). First you say what the code does, then it runs in the locked frame, and each line lands next to your guess. `?q=3` is the address of one. The answer is saved like the one to an interview question.
- **Solved examples** is for finished designs (`solved`). Its notes lead to `?step=solution`, where a cover lies on the solution (`src/kinds/designs/Solved.tsx`). Nothing counts there, and lifting the cover does not open the solution in "Build".
- **Watch** shows every series as a folder (`src/kinds/videos/Playlist.tsx`). Two series can have the same video, and you tick it once.
- **Rapid fire** shows the interview questions of all exercises in the topic (`src/features/questions/Rapid.tsx`): ten on the clock, one by one, or as a list. `round.ts` picks the ten: at most four that you missed before, then new ones, then the ones you know. "Quick questions" in the interview is the same page, for all topics of your roles.
- `resources` in `track.ts` are links to good pages elsewhere, for any tab.
- **An empty tab does not show.** `tabsOf` in `src/lib/sections.ts` puts all of this together.

## The simulators

A simulator is a function and a drawing. `simulate.ts` of a design or a concept turns the settings of the knobs into a whole **run**, as plain data, from the first moment to the last. `Stage.tsx` draws the run at the time `t`.

`src/kinds/designs/Simulator.tsx` does the rest: the clock, the slider for the time, the lines of the measurements, the comparison with the setting before, the goals. So a new simulator is no new interface, and its claims can be tested without a browser (`testing.ts`).

## Saved data

Everything that you make is saved in your browser, in IndexedDB. `src/lib/db.ts` is the only file that touches it, through [Dexie](https://dexie.org). If you sign in, your other devices get a copy ([backend.md](backend.md)).

| Table | One row for |
| --- | --- |
| `drafts` | the code in an editor. For apps, all files as JSON. Also the résumé and the job description |
| `attempts` | every run of the checks, with the code |
| `revisions` | when to do a solved problem again |
| `lessons`, `answers` | chapters, and your answers to interview questions |
| `episodes`, `docs` | videos and pages of the React docs that you marked |
| `interviews` | whole conversations with their reports |
| `notes`, `settings` | your sticky notes on the map, and what the app remembers about you, such as your plates, the steps that you skip, what came up in your interviews, and the ids of the messages that you wrote to us |
| `changes`, `sync` | what the server does not know yet, and how far this browser is with it |

- **Rows are found by the slug of an exercise.** So a slug must stay what it is, while titles, addresses and folders above it may change. Old addresses lead to the new ones by the slug.
- The database is called `casework`, after the first name of this app. Renaming it would lose everybody's progress.
- A change of the tables needs a new `db.version(n)`. Never edit an old one. A new table with something that people make also goes into `YOURS`, or no backup and no other device would get it.
- **Rows need the same key on every device**: a slug, an address or a time, never a number that the browser counts up.
- Progress is never stored, only calculated: `progressOf` for problems, apps, broken pages and incidents, a rule in `index.ts` for the other kinds.
- After a solved problem you rate yourself. "Shaky" brings it back after one day, "okay" after three, "solid" after seven, then after twice as long each time. When it is due, its solution is locked again.

## The code that you write runs in a locked frame

Practice code can be anything: an endless loop, a page that reloads itself, code from a friend. It must reach neither your progress nor your login.

`frame.html` opens in an iframe with `sandbox`, but without `allow-same-origin`. The browser then treats it as a website of its own, without cookies and without our database. The page and the frame only exchange messages (`src/lab/frame/frame.ts`). Online, the page of the frame also carries the same lock in its headers, in case somebody opens it alone.

- **Problems** run in a worker inside the frame. `run.ts` ends both after 5 seconds without progress.
- **Apps and chapters** run in the frame itself. `sandbox.ts` removes the types with [Sucrase](https://github.com/alangpierce/sucrase), loads the files with a tiny module system and renders them. `useSandbox.ts` drives it from outside.
- **Broken pages** open `/frame#page` (`pages.ts`): only their HTML and CSS, without React and Tailwind. Their checks measure what the browser has drawn, and may ask for another width. The frame then says so, and the preview around it changes its size.
- **Questions about output** are played once (`src/lab/Play.tsx`, `play.ts`). Plain JavaScript is a real `<script>` in `/frame#js`, because `var` and `this` are something else in a module.

Some of it looks strange until you know the reason:

| What you see | Why |
| --- | --- |
| The worker starts from a `data:` address that imports the real script | Chrome does not start module workers from a `blob:` in a locked frame, and a script of another origin may not become a worker |
| `loops.ts` puts a call into every loop | After 2.5 seconds, the call throws, and the lesson goes on. Without it, Chrome needs seconds to start a new frame (next line), and a browser that keeps the frame in the process of the page would freeze |
| After a hang, `useSandbox` replaces the frame up to 8 times | Chrome likes to put the next frame into the process that hangs. This still happens, because a regular expression can hang without any loop |
| `allow="focus-without-user-activation *"`, but only during checks | Checks type into fields and need the focus. While you write code, the preview must not steal it |
| `focus.ts` moves the focus by itself, but only in Safari | Safari never lets a locked frame have the focus before somebody has clicked inside of it. Without this, a quarter of the exercises said "failed" there although they were right |
| `errors.ts` catches the errors of timers and listeners, but only where a browser hides them | In a frame without rights, Safari says "Script error." and nothing else. Firefox does the same in the worker |
| `cors: { origin: 'null' }` in `vite.config.ts`, and `Access-Control-Allow-Origin` in `public/_headers` | The frame has no origin, and its scripts are modules. They have to be allowed for it |
| `build/frame.ts` builds the frame on its own | Practice code needs the development version of React, also online: with warnings, full error messages and Strict Mode. The page has the small version |
| The frame opens `/frame`, not `/frame.html` | Cloudflare leaves out the ending, and would only send the browser on |
| `sandbox.ts` removes styles from the head before it draws | React keeps a `<style href>` for good. After an edit, the old one would win |
| Types are not checked | A mistake in a type should not stop you from running your code |

## Tests

`pnpm test` runs the content as well as the code:

- Every solution passes all of its checks, and every starter fails at least one.
- Every example of every lesson runs. In a chapter, `before/` fails its check, and `after/` passes.
- Every simulator runs with each knob at both ends, and draws no `NaN`. Its goals need the help of the reader, and each of them can be reached.
- The code of every question in `output.md` prints what its `console` says, line by line. For CSS, only the right picture is the one that Chrome draws.
- Broken pages, and the pictures of CSS questions, are measured in the Chrome of your computer (`build/chrome.ts`), because the pretend browser of the other tests knows no layout. Without Chrome these tests are skipped on your computer. The pipeline never skips them.
- Slugs, orders, paths, links to the docs and links between exercises fit together.
- The row of topics is right for every combination of plates.
- Rules with numbers have their own tests: progress, revision, today's plan, the note after a set, the loop guard, contrast, everything around the interview.
- Two browsers and the real server exchange changes, and two people must not see what is private.

Exercises mostly wait for timers. So `build/parts.ts` splits them into parts that run at the same time. If you add many exercises of one kind, give it more parts in `vite.config.ts`.

What only a browser shows about the app itself, such as focus, dragging and its layout, is checked by hand or with a script in Chrome.

## Adding a type of exercise

1. Create `src/kinds/<kind>/` with `index.ts` (see above), `card.ts` and the page.
2. `card.ts` returns only what a list shows. The page gets it as `{ card }` and loads the rest with `folderOf(card)`.
3. For exercises with a story, checks and a twist, take `progress: solving`, `useCase` and `BriefPanel`. They bring drafts, runs, review, explanation and revision with them.
4. Write a test next to it that runs every exercise, and add the kind to `inParts` in `vite.config.ts`.
5. Describe the format in [content.md](content.md).
