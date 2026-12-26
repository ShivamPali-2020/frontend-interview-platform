---
name: add-design
description: Adds a new system design to Engineering Gym, with a lesson, a simulator to break, an app to build, a board to draw and interview questions, or a short lesson about one idea of system design (a concept), or changes an existing one. Use when somebody asks for a new design, a system design topic or concept, a simulator, or says that one is unclear or wrong.
---

# Add a design

Read "A design" in `docs/content.md`, and one finished design from start to end, for example `src/tracks/system-design/designs/design-tickets/`. New ones must sound like it.

**The person who asks will probably practise it.** In chat, mention only the title, the setting and the ideas. Never the goals' answers, the solution, the hidden checks or the twist.

## Steps

1. **Look at what exists:** `grep -h "setting:\|concepts:" src/tracks/*/designs/*/brief.ts`. The new one needs an idea of its own, and its app must not repeat a problem or an app (`grep -h "concepts:" src/tracks/*/{problems,apps}/*/brief.ts`).
2. **Find the one thing that is hard.** Not "a chat", but "a message must not get lost, and nobody knows whether it arrived". The simulator breaks it, the app repairs it, and the last question is about it.
3. **Collect facts** from the official documents (MDN, web.dev, an RFC, the rules of a platform). Every number in the lesson has a source, or it is calculated in front of the reader, or the text says that it is invented.
4. **Write the simulator first.** If the model has nothing that surprises you, the design has no idea yet.
   - Write `simulate.ts` without a picture, and try hundreds of settings with a small script. Is there a trade-off, or does "everything to the maximum" win? Then change the model.
   - Choose three goals. The first one breaks something, the last one is hard but fair. Prove all of them in `simulate.test.ts`, and add a test for every claim that the lesson makes about the model.
   - Then draw `Stage.tsx`. Somebody who does not read a word should still see that something goes wrong.
5. **Build the app** as in the skill `add-problem`: the solution first, with the twist, then the checks, the starter and the brief. The starter works on a good day, and fails on the days that the lesson talks about. It must fail the checks without crashing.
6. **Write `learn.md`** along the stops of an interview. The reader decides, and the text shows what each decision costs.
7. **Draw `plan`** and write the checklist. The questions lead to the boxes, and `why` says what a missing box would cost.
8. **Write the questions** from "Core" to "Advanced", and `call`, the problem in the words of somebody who does not know what is hard about it.
9. **Draw `scene.tsx`**, set `order` and `roles`, and choose videos of the series that fit. Put the slug into `src/tracks/system-design/path.ts`, with the videos that prepare for it.

## A lesson about one idea

Is it one idea that several designs need, such as caches or a login? Then it is a concept: `src/tracks/system-design/concepts/concept-<name>/`. Read "A lesson about one idea" in `docs/content.md`, and `concept-cache` from start to end. Steps 1, 3, 4, 6, 7 and 9 are the same, without the app, the checklist and the call.

- Try out what a browser does before you write it down: a small server, a real Chrome, and a number that you have measured.
- The simulator must not repeat the one of a design. The design shows a whole product, the concept only its one decision.

## Check

```sh
pnpm exec vitest run --project unit src/tracks/system-design/designs/<slug>
pnpm exec vitest run --project 'designs-*' -t <slug>
pnpm exec vitest run --project 'apps-*' -t <slug>
pnpm build
```

- Open all five steps by day and at night, on a wide window and on a phone. Look at the stage at the start, in the middle and at the end, with every knob at both ends: does any text leave its box?
- Reach the three goals by hand. Did you need the lesson for it? Then it is right.
- Run the solution in the app and use it like a person who is in a hurry. Then do the same with the starter: can you see what is wrong?
- Open `?step=solution`. The finished example uses the same texts, so read them once in that order.
- Commit it on its own, with a message that gives nothing away: "Add the eleventh design".
