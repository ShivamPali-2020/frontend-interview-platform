# Engineering Gym

Practice for frontend interviews: problems, apps, a React course and mock interviews. The owner prepares for senior roles with it and shares it with friends. Practice matters more than platform features, so keep code minimal.

## Commands

- `pnpm dev` (port 5173, or `PORT=…`), `pnpm test`, `pnpm build` (types and build).
- Run every tool through pnpm (`pnpm exec …`). `.npmrc` pins Node 24, because the build reads TypeScript directly.
- One exercise: `pnpm exec vitest run --project 'problems-*' -t <slug>`. The same with `apps-*` and `chapters-*`.

## Where things are

A **track** is a topic, a **kind** is a type of exercise, and every exercise is a folder: `src/tracks/<track>/<kind>/<slug>/`. The app finds it by itself.

| Before you work on | Read |
| --- | --- |
| folders, saved data, the locked frame, tests | `docs/architecture.md` |
| exercises, chapters, a new topic | `docs/content.md`, and the skills `add-problem`, `add-chapter`, `add-track` |
| anything you can see | `DESIGN.md`, and the skill `board-design` |
| interviews, reviews, the tutor | `docs/ai.md` |

These documents are part of the code. If you change how something works, change its document in the same commit.

## Rules

**Exercises**
- **No spoilers.** The owner solves them, too. Never print, quote or summarise solutions, hidden checks or locked twists in chat unless asked. Commit content separately from app code.
- **While somebody solves, nothing helps them:** no AI, no suggestions in the editor, no solution. A hidden check that fails says only "Hidden check failed". The solution opens when it is solved or given up, and loads only then.
- **A review explains why** something could be better. It never rewrites the code.
- Problems begin with a story, chapters teach first. Every checked behaviour is stated in the brief. Facts come from the official docs, and every claim about behaviour is tried out before it is written down.
- Never invent progress, episodes, names or numbers.

**Data**
- Only `src/lib/db.ts` touches IndexedDB. New tables need a new `db.version(n)`. Slugs and the database name `casework` never change, or people lose their progress.
- Practice code runs only in the locked frame (`src/lab/frame/`), never in the page.

**AI**
- No prompt may contain a solution, a hidden check or a locked twist.
- Every request costs somebody money or free quota. Ask only on a click, a turn, or a look of the interviewer. Test with a pretend server, and never send a real request without the owner's OK.
- Interview messages are only ever added, and `system` is saved with them, because Claude rejects a conversation that changed. An answer that was cut off or declined never counts.
- Keys live in `.env.local`. Only `src/features/ai/server.ts` reads them. This repository is public.

**Code**
- What a list shows about an exercise goes on its card (`card.ts`), and cards stay small, because all of them are part of the start page.
- Nothing imports from `src/app/`. Colours come from `src/design/styles.css`, and work in both themes and in "Calm".
- Names of files differ by more than upper and lower case, because macOS cannot tell those apart.
- No new dependency, backend or abstraction without a present need.
