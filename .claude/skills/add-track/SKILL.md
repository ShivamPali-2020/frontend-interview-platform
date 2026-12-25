---
name: add-track
description: Adds a whole new topic (track) to Engineering Gym, such as AI learning, CSS or testing, or a new type of exercise (kind). Use when somebody wants the app to cover a new subject or to offer a new way to practise.
---

# Add a topic, or a new type of exercise

First decide which of the two it is:

- **A new topic** (AI, CSS, testing) is a **track**. It needs content, but no code.
- **A new way to practise** (find the bug in a log, answer in one minute) is a **kind**. It needs code, and then every track can use it.

If an existing kind fits, use it. Three problems in a known format are worth more than one new format.

## A new topic

1. Create `src/tracks/<track>/track.ts`. The template is in `docs/content.md`, "A new topic".
2. Choose a `colour` that no other topic uses. Draw a `doodle` of three to six lines that says what the topic is about.
3. Write a `promise`: what you can do after it, not what it contains.
4. Add the first exercises with the skills `add-problem`, `add-chapter` and `add-design`. A topic with fewer than three looks abandoned.
5. Add `resources` for good pages elsewhere, such as the official docs. Open every link before you add it.
6. If the topic stands in `src/app/soon.ts`, take it out there.
7. For a course, plan all `parts` first and write the story in one sentence for each (`stage`).

The menu, the start page, the map, the profile and `/<track>` with its tabs show it by themselves. Nobody has to choose the tabs: `docs/content.md` says what belongs where. `src/app/newTrack.test.tsx` makes sure of that.

## A new kind

Follow "Adding a type of exercise" in `docs/architecture.md`. Decide these before you write code:

- When does it count as done, and does it come back for revision?
- In which tab of its topic does it appear (`places`)?
- What is on its card? Only what a list shows.
- What must stay hidden until it is solved, and does it load separately?
- Does it run somebody's code? Then only in the locked frame.
- Which test runs every exercise of this kind, and proves that a wrong answer fails?

## Check

- `pnpm test` and `pnpm build`.
- Look at `/`, `/map`, `/profile` and `/<track>` by day and at night, on a wide window and on a phone. On the map, every note needs a place of its own.
- The menu fits at 1024 and at 1280 pixels. With more than three topics, it is behind a button below 1280.
