# Engineering Gym

Practice for engineering interviews: problems, apps, broken pages, incidents, a React course, system designs with the ideas behind them, and mock interviews. Frontend is released first. Backend, testing, TypeScript and Java say "coming soon" until then. The owner prepares for senior roles with it and shares it with friends. Practice comes first on every page, because it is what others do not have, and it matters more than platform features. So keep code minimal. It runs for free on Cloudflare, and works without an account.

## Commands

- `pnpm dev` (port 5173, or `PORT=…`), `pnpm test`, `pnpm build` (types and build), `pnpm preview` (the built site with the real headers).
- **A merge into `main` puts it online for everybody** (`.github/workflows/pipeline.yml`). Only the owner merges, each time. So never push to `main`: every change gets a branch and a pull request.
- One dev server or preview at a time in this folder: they share a database in `.cloudflare/`.
- Run every tool through pnpm (`pnpm exec …`). `.npmrc` pins Node 24, because the build reads TypeScript directly.
- One exercise: `pnpm exec vitest run --project 'problems-*' -t <slug>`. The same with `apps-*` (incidents, too), `pages-*` (needs Chrome), `chapters-*` and `designs-*` (concepts, too). The app of a design runs with `apps-*`, and its simulator with `--project unit`, like everything else and the server.

## Where things are

A **track** is a topic, a **kind** is a type of exercise, and every exercise is a folder: `src/tracks/<track>/<kind>/<slug>/`. The app finds it by itself. `path.ts` of the track says in which order one learns, and needs the slug of every exercise. Questions without a folder stand in `output.md` ("What does this print?") and `questions.md` of the track. A **role** (frontend, backend, testing) is what somebody trains for. It decides which topics they see, and never locks anything.

| Before you work on | Read |
| --- | --- |
| folders, pages, roles, paths, saved data, the locked frame, tests | `docs/architecture.md` |
| exercises, chapters, designs, questions, a new topic | `docs/content.md`, and the skills `add-problem`, `add-chapter`, `add-design`, `add-track` |
| anything you can see | `DESIGN.md`, and the skill `board-design` |
| interviews, reviews, the tutor | `docs/ai.md` |
| signing in, sync, partners, the front desk (`/admin`), messages, visits, the database of the server | `docs/backend.md` |
| going online, headers, secrets | `docs/deploy.md`, and the skill `deploy` |

These documents are part of the code. If you change how something works, change its document in the same commit.

## Rules

**Exercises**
- **No spoilers.** The owner solves them, too. Never print, quote or summarise solutions, hidden checks, locked twists or causes of incidents in chat unless asked. Commit content separately from app code.
- The same goes for everybody else's eyes: titles, descriptions and the HTML of a page are public ([deploy.md](docs/deploy.md#search-engines-and-links-in-a-chat)).
- **While somebody solves, nothing helps them:** no AI, no suggestions in the editor, no solution. A hidden check that fails says only "Hidden check failed". The solution opens when it is solved or given up, and loads only then. The one exception is the tab "Solved examples" of the designs: each has a cover, and loads when somebody lifts it.
- **A review explains why** something could be better. It never rewrites the code.
- Problems begin with a story, chapters teach first. Every checked behaviour is stated in the brief. Facts come from the official docs, and every claim about behaviour is tried out before it is written down.
- Never invent progress, episodes, names or numbers.

**Data**
- Only `src/lib/db.ts` touches IndexedDB. New tables need a new `db.version(n)`. Slugs, the keys of rows and the database name `casework` never change, or people lose their progress.
- The browser stays in charge: save there first, and never wait for the server. The server never saves the résumé, the job description or the conversation of an interview.
- `/privacy` is a promise. If you change what is saved, sent, or shown to partners or the team, change that page in the same commit.
- Visits are counted without knowing anybody: no id, no cookie, no address. What people solve without an account is never sent.
- The owner is whoever has the confirmed email address in the secret `OWNER`. Never write that address into the code.
- Practice code runs only in the locked frame (`src/lab/frame/`), never in the page.
- A new outside address (picture, frame, voice) has to be allowed in `public/_headers`. `pnpm dev` does not show that, `pnpm preview` does.

**AI**
- No prompt may contain a solution, a hidden check or a locked twist.
- Every request costs somebody money or free quota. Ask only on a click, a turn, or a look of the interviewer. Test with a pretend server, and never send a real request without the owner's OK.
- On a call, nothing lies on the board or the editor, and nothing moves under the hand of somebody who draws or types. The owner cares most about this.
- Interview messages are only ever added, and `system` is saved with them, because Claude rejects a conversation that changed. An answer that was cut off or declined never counts.
- **The key of a visitor stays in their browser** (`src/lib/keys.ts`), and goes only to its own service. It never reaches our server, a log or the export, because the owner promises that to everybody. Our own keys live in `.env.local`, and only `build/ai.ts` reads them. This repository is public.
- `build/ai.ts` asks a fixed list of addresses. Never let a request choose one. A new service needs its address in `public/_headers`, too.

**Code**
- A new page outside of the topics needs its name in `src/lib/pages.ts` and its description in `src/lib/heads.ts`. If it is somebody's own business, it is `HIDDEN` there.
- What a list shows about an exercise goes on its card (`card.ts`), and cards stay small, because all of them are part of the start page.
- Nothing imports from `src/app/`. Colours come from `src/design/styles.css`, and work in both themes and in "Calm".
- Names of files differ by more than upper and lower case, because macOS cannot tell those apart.
- No new dependency, backend or abstraction without a present need.
