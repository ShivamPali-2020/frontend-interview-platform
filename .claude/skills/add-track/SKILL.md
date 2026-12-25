---
name: add-track
description: Adds a whole new topic (track) to Engineering Gym, such as Node.js, databases or Playwright, with its roles and its path, or a new type of exercise (kind), or a playlist from YouTube. Use when somebody wants the app to cover a new subject, to show a new series of videos, or to offer a new way to practise.
---

# Add a topic, or a new type of exercise

First decide which of the two it is:

- **A new topic** (Node.js, databases, Playwright) is a **track**. It needs content, but no code.
- **A new way to practise** (find the bug in a log, answer in one minute) is a **kind**. It needs code, and then every track can use it.

If an existing kind fits, use it. Three problems in a known format are worth more than one new format.

## A new topic

1. Create `src/tracks/<track>/track.ts`. The template is in `docs/content.md`, "A new topic".
2. Choose a `colour` that no other topic uses. Draw a `doodle` of three to six lines that says what the topic is about.
3. Write a `promise`: what you can do after it, not what it contains.
4. Add the first exercises with the skills `add-problem`, `add-chapter` and `add-design`. A topic with fewer than three looks abandoned. **If they come later, write `soon` instead**: two to four things that will be there. Then the topic hangs in grey at the end of the row, and needs no path yet.
5. Add `resources` for good pages elsewhere, such as the official docs. Open every link before you add it.
6. Name its `roles`: who needs it? Choose its `order`, which is its place in the row at the top.
7. Write the path, `src/tracks/<track>/path.ts`: every exercise at one station, what teaches first. Read it as somebody who opens the topic for the first time.
8. For a course, plan all `parts` first and write the story in one sentence for each (`stage`).

The row of topics, the start page, the library, the map, the profile and `/<track>` with its tabs show it by themselves. Nobody has to choose the tabs: `docs/content.md` says what belongs where. `src/app/newTrack.test.tsx` makes sure of that.

If the topic was there with `soon`, delete that line in `track.ts`. If it completes a role, delete the `soon` of the role in `src/lib/roles.ts`. Only the owner decides that.

## A playlist

"A series of videos" in `docs/content.md` has the format. Take titles, lengths and the order from YouTube, name the `roles`, and add the videos that fit to the path. The folder in "Watch" and in the library appears by itself.

## A new kind

Follow "Adding a type of exercise" in `docs/architecture.md`. Decide these before you write code:

- When does it count as done, and does it come back for revision?
- In which tab of its topic does it appear (`places`), and does it teach (`teaches`)?
- What is on its card? Only what a list shows.
- What must stay hidden until it is solved, and does it load separately?
- Does it run somebody's code? Then only in the locked frame.
- Which test runs every exercise of this kind, and proves that a wrong answer fails?

## Check

- `pnpm test` and `pnpm build`.
- Look at `/`, `/map`, `/library`, `/profile` and `/<track>` by day and at night, on a wide window and on a phone. On the map, every note needs a place of its own.
- Load each plate, and all of them. Is the row of topics right, and can one still reach the last topic on a phone?
