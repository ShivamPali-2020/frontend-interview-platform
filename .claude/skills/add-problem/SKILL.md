---
name: add-problem
description: Adds a new practice exercise to Engineering Gym, either a JavaScript problem (one file), a React app (several files), a broken page whose CSS has to be repaired, or an incident (messages, a log and broken code), with story, checks, twist, solution and picture. Also adds questions of the kind "What does this print?" or "What does the browser draw?". Use when somebody asks for a new or another problem, app, CSS exercise, debugging exercise, output question, machine coding task or challenge, or wants to change one.
---

# Add a problem, an app, a broken page or an incident

Read `docs/content.md` first: "What makes a good exercise", and the part about problems, apps, broken pages or incidents. It has the templates and the functions that checks can use.

**The person who asks will probably solve it.** In chat, mention only the title, the setting and what it trains. Never the solution, the hidden checks, the twist or the cause of an incident.

## Steps

1. **Look at what exists.** List the titles and `concepts` of all exercises of this kind (`grep -h "title:\|concepts:" src/tracks/*/{problems,apps,pages,incidents}/*/brief.ts`). The new one must train something else, or the same idea in a clearly different situation.
2. **Find the situation.** Who has the problem, what does it cost them, and what do they see? If you can swap the story for any other, it is not a story yet.
3. **Write the solution first**, including the twist. If a senior engineer needs more than about 60 minutes for it, cut.
4. **Break it on purpose.** Write down the three mistakes that a good developer makes here. Each becomes a check. State the behaviour in `requirements`, and hide the check if the requirement is easy to overlook.
5. **Write `starter`, `tests.js` and `brief.ts`.** Then compare: every check needs a sentence in the brief, and every requirement needs a check.
6. **Draw `scene.tsx`.** It shows the problem, not the solution.
7. **Set `order`** to the next free number, and put the slug into `src/tracks/<track>/path.ts`: at which station does it help most?

## Check

```sh
pnpm exec vitest run --project 'problems-*' -t <slug>   # or 'apps-*' (incidents, too), or 'pages-*'
pnpm exec vitest run --project unit src/lib src/features/map
pnpm build
```

- The solution passes and the starter fails, three times in a row. Checks with timers must not be flaky.
- Try two other correct solutions in your head, or better in a scratch file. If a check refuses one of them, the check is wrong.
- For a broken page: try the typical wrong repairs as well. Each of them has to fail. Then try low and high windows and a wider font, and solve it once in the browser, on a wide window and on a phone.
- For an incident: follow `problem` step by step in the preview. Is the complaint visible? Then rule out each suspect with nothing but the messages, the log and the code.
- Open `/<track>/<kind>/<slug>` by day and at night. Is the title on one or two lines, does the picture move, is the text free of hints?
- Commit it on its own, with a message that gives nothing away: "Add a problem about timers".

## A question about output

"What does this print?" and "What does the browser draw?" need no folder. They stand in `src/tracks/<track>/output.md`, and "Output-based magic" in `docs/content.md` has the format.

1. Look for a surprise that costs people time in real code, not for a riddle that nobody would write. Read the questions that are there: each trains another idea.
2. Write short code from a real situation, run it, and copy what it printed.
3. For each common mistake, add one trap, or one wrong picture that looks like it.
4. Explain why, in a few sentences, and what you would write instead. Try that, too.
5. `pnpm exec vitest run --project unit src/features/output` runs all of them. Then play the new one in the browser.
