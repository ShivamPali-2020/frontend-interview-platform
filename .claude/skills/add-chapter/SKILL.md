---
name: add-chapter
description: Adds or rewrites a chapter of a course in Engineering Gym, with a lesson, runnable examples, a moving picture, a lab and interview questions. Use when somebody asks to teach a concept, says that a topic is missing or unclear, or wants a new lesson.
---

# Add a chapter

Read "A chapter" in `docs/content.md`, and one finished chapter from start to end, for example `src/tracks/react/chapters/components/`. New ones must sound like it.

## Steps

1. **Learn the idea from the official docs**, not from memory. For React: react.dev. Note what changed in recent versions. Collect the pages for `docs`, and add missing ones to `src/features/docs/docs.ts`.
2. **Find the one sentence** that somebody should remember a week later. Everything in the chapter serves it.
3. **Place it.** Which chapters must come before, and which use it later? Set `part` and `order`, and move the ones behind it in this part. Put the slug into `path.ts` of the track, before the exercises that need it.
4. **Write `learn.md`.** The concept in simple words → what you will learn → in plain JavaScript → how the library solves it → steps with examples that run → when it goes wrong → words to know → try it yourself → recap.
5. **Continue the story.** Look at `stage` in `track.ts` and at the chapters before and after, so that people, numbers and events fit.
6. **Build the lab:** `before/` has a problem that one can *see*, `after/` is one good answer, and `check.js` tells them apart.
7. **Choose the picture.** `steps` for something that moves, `tree` for what renders, `timeline` for time, `folders` for structure, `life` for what runs at the start, in between and at the end.
8. **Write three to five questions**, from "Core" to "Senior". Say the answers out loud. If one takes more than 40 seconds, shorten it. A really hard one belongs into `questions.md` of the track, as an advanced question, and "What does this print?" into `output.md`. `docs/content.md` has both formats.

## Check

- **Try every claim about behaviour** before you keep it: how often something renders, in which order things print, which warning appears. Run it in the lab and read the real output. Quote real error messages.
- `pnpm exec vitest run --project 'chapters-*' -t <slug>`, then `pnpm test` and `pnpm build`.
- Open the chapter by day and at night. Run every example. In "Practise", the first version fails and the fix passes.
- Read the lesson once as somebody who has never heard of the idea. Every term has to be explained before it is used.
- In chat, don't tell what the lab hides or what the fix is.
