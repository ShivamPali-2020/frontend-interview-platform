# Casework: personal frontend interview practice

Local, single-user app for Senior Frontend interview prep. Practice matters more than platform features: keep code minimal.

## Commands
- `pnpm dev` (always port 5173), `pnpm test`, `pnpm build` (type check and build)

## Structure
- `src/db.ts`: the only file that touches IndexedDB (Dexie). Schema changes need a new `db.version(n)`.
- `src/runner/`: runs user code in a fresh Web Worker. It is not a security sandbox.
- `src/missions/<slug>/`: `brief.ts`, `starter.js`, `tests.js`, `solution.js`. Loaded by glob; `order` in the brief sets position.
- `src/react-lab/<slug>/`: `brief.ts`, `starter/`, `solution/`, `tests.js`. Slugs start with `react-`, because drafts share one table with missions. Files in `locked` are re-exported from the starter in `solution/`.
- `src/react-lab/sandbox.ts`: compiles (sucrase, types are not checked), renders and tests React code. It runs in `preview.html` on `preview<n>.localhost`, so practice code cannot reach saved progress. After a hang, `useSandbox.ts` moves to the next address, because Chrome keeps one process per address.
- `src/learn/<slug>/`: one chapter of the React story. `learn.md` teaches, `lesson.ts` holds the picture, the practice and the interview, and `before/`, `after/`, `check.js` are its lab. `order` sets the position. `learn.test.ts` checks the shape, runs every example, and makes sure that only `after/` passes.
- `src/learn/teaching.ts`: reads `learn.md`. "```tsx run" is a complete `App.tsx`, "```js run" is plain JavaScript that fills `#root`; both open in the lab. `[picture]` places the picture. A list in which every item starts with `**Term**` becomes labelled rows.
- `src/learn/docs.ts`: official pages, shown in a frame on `/docs` and next to each chapter. Only sites that allow it (tanstack.com does not).
- `src/learn/Blocks.tsx`: lays out lesson text, and everything an AI writes.
- `src/ai/`: all that talks to Claude, Gemini or OpenAI: mock interview, code review, feedback on answers, tutor. `config.ts` has the model, key name and price of each, and the effort per task. `services.ts` turns a question into a request for each (Gemini takes the format of OpenAI). `server.ts` is a Vite plugin that passes questions on, decides what counts as an answer, and is the only file that reads the keys (`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY` in `.env.local`, never committed). You choose who interviews you; everything else asks the first service with a key. Prompts are in `interview.ts` and `prompts.ts`; `voice.ts` wraps the speech APIs of the browser.
- `src/Case.tsx`, `src/Cards.tsx`: brief, results and cards shared by missions and assignments.
- `src/course.ts`: verified Namaste JavaScript videos. Progress for them is stored in `episodes` on first interaction.
- `src/scripts.ts`: event loop walkthroughs as frames; `src/EventLoop.tsx` plays them.
- `src/Scene.tsx`: the colour and animated picture of each mission and assignment. A new one needs both.
- `src/pages/`: one file per screen. Follow `DESIGN.md`.

## Rules
- **No spoilers.** Never print, quote or summarise `solution.js`, `solution/`, `after/`, hidden tests or locked twists in chat unless asked. Commit mission and chapter content separately from app code.
- **Solve Mode:** no AI, editor suggestions or solution access. Failed hidden tests show only "Hidden check failed". In a chapter, the tutor is off in Practise until the solution is open. No prompt may contain a solution, a hidden test or a locked twist.
- **Review Mode:** only on explicit request. Explain why something could improve; do not rewrite the code.
- **Explanation Mode:** unlocks on completion or an explicit reveal.
- **Missions are story-first:** realistic situation → problem → challenge → twist → trade-offs → interview link. No textbook intros or generic algorithm puzzles.
- **Chapters teach first.** The concept → what you will learn → in plain JavaScript → how React solves it → steps with runnable examples → when it goes wrong → words to know → try it yourself → recap. Only then the story problem, and then the interview. Simple words before terms, and honest about what plain JavaScript can do. Take facts from the official docs and try every claim about behaviour before writing it down.
- Every tested behaviour must be stated in the brief. Hidden tests check stated requirements, not surprises. In the React Lab, roles, labels and texts go in `screen`; those of the twist go in the twist, or they spoil it.
- Interview messages are append-only and `system` is saved with them, because Claude rejects a conversation that changed. They are kept in the format of Claude, and the others get only the text. A cut off or declined answer never counts.
- Every request costs the user money, or part of the free limit of Gemini. Ask only on a click or a turn in the interview, and show what an interview cost.
- Never show invented progress or episode data.
- No new dependency, backend or abstraction without a present need.
