---
name: board-design
description: The look of Engineering Gym, a shared whiteboard with sticky notes, handwriting and named cursors, by day and at night. Use before creating or changing any page, component, animation, colour or text that people see in this app.
---

# Design for the board

Read `DESIGN.md`. It has the colours, the building blocks and the rules for motion and words. Then look at a page that is close to what you need:

| You need | Look at |
| --- | --- |
| a page of notes, with index tabs | `src/features/interview/Hub.tsx`, `src/app/TrackPage.tsx` |
| a page with one big idea at the top | `src/app/Welcome.tsx`, `src/app/Home.tsx` |
| a way with stations | `src/features/path/Stations.tsx` |
| a tool that fills the window | `src/kinds/problems/Problem.tsx`, with `workspace` and `Folder` |
| a guess, and then what really happens | `src/features/output/Output.tsx` |
| a form with choices | `src/features/interview/Lobby.tsx` |
| numbers about a person | `src/features/profile/Profile.tsx` |
| something to drag | `src/features/map/`, `src/design/Diagram.tsx` |

## How to decide

1. **What is the one thing** a person does here? Give it the frame (`Selected`), the primary button or the biggest note. Only one.
2. **Is it a thing you open?** Then it is a `Note`. Is it something to read or fill in? Then it is a `sheet`, and it stands straight.
3. **Which colour?** The one of its track, through `data-note`. If it belongs to no track, use black and white.
4. **What moves, and why?** Name the reason: it explains, confirms or welcomes. If you cannot, leave it out.
5. **What does it say when it is empty**, while it loads and when it fails? Write those texts first.

## Mistakes that are easy to make here

- Text in `text-accent` on a note: inside `note`, all pens turn dark by themselves. Don't set colours again.
- `position: absolute` on a `Stamp` or a note that already has `relative`: pass the position as `className`.
- A new animation without "Calm": in a component, use `useCalm()`.
- A picture of a page in full length shows empty scenes below the fold. They only draw what is visible. That is not a bug.
- Handwriting for something important. It is for remarks.

## Check

Look at it yourself, and don't trust the code: by day and at night, at 1440, 820 and 390 pixels, with the keyboard, and once with "Calm". New colours need a line in `src/design/styles.test.ts`. If you add a building block, add it to the table in `DESIGN.md`.
