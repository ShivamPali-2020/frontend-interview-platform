# Casework: personal frontend interview practice

Local, single-user app for Senior Frontend interview prep. Practice matters more than platform features: keep code minimal.

## Commands
- `pnpm dev` (always port 5173), `pnpm test`, `pnpm build` (type check and build)

## Structure
- `src/db.ts`: the only file that touches IndexedDB (Dexie). Schema changes need a new `db.version(n)`.
- `src/runner/`: runs user code in a fresh Web Worker. It is not a security sandbox.
- `src/missions/<slug>/`: `brief.ts`, `starter.js`, `tests.js`, `solution.js`. Loaded by glob; `order` in the brief sets position.
- `src/course.ts`: verified Namaste JavaScript videos. Progress for them is stored in `episodes` on first interaction.
- `src/scripts.ts`: event loop walkthroughs as frames; `src/EventLoop.tsx` plays them.
- `src/Scene.tsx`: each mission's colour and animated picture. A new mission needs both.
- `src/pages/`: one file per screen. Follow `DESIGN.md`.

## Rules
- **No spoilers.** Never print, quote or summarise `solution.js`, hidden tests or locked twists in chat unless asked. Commit mission content separately from app code.
- **Solve Mode:** no AI, editor suggestions or solution access. Failed hidden tests show only "Hidden check failed".
- **Review Mode:** only on explicit request. Explain why something could improve; do not rewrite the code.
- **Explanation Mode:** unlocks on completion or an explicit reveal.
- **Missions are story-first:** realistic situation → problem → challenge → twist → trade-offs → interview link. No textbook intros or generic algorithm puzzles.
- Every tested behaviour must be stated in the brief. Hidden tests check stated requirements, not surprises.
- Never show invented progress or episode data.
- No new dependency, backend or abstraction without a present need.
