# Design: the board

Engineering Gym looks like the shared board of a team that likes its work: dots, dark ink, coloured sticky notes, handwriting, and cursors with names. It should feel like a place where you pick up a pen, not like a course platform.

Everything here lives in `src/design/`. `styles.css` holds all colours for both themes. Use its names, never a raw colour.

## Three rules

1. **The board is quiet, the notes are loud.** Background, text and lines are black and white. Colour means something: which topic a note belongs to, who is writing, what passed and what failed.
2. **Handmade, not messy.** Notes stand at a small angle, titles are handwritten, arrows draw themselves. Text that you read for longer stays straight, on a white sheet, in lines of at most 65 characters.
3. **Motion explains, confirms or welcomes.** While you solve something, only your results move.

## Colours

| Name | Day | Night | For |
| --- | --- | --- | --- |
| `canvas`, `dot` | white, light grey | near black, dark grey | the board |
| `panel`, `raised` | white, very light grey | dark grey, lighter grey | sheets, and what stands out on them |
| `line`, `edge` | light, black | dark, grey | lines inside a sheet, and the edge around it |
| `ink`, `muted`, `faint` | three darks | three lights | text, supporting text, details |
| `accent` | violet | light violet | links, handwriting, whatever is selected |
| `you`, `interviewer` | violet, red | violet, pink | the selection, and the pen of the interviewer |
| `pass`, `fail` | green, red | light green, light red | results, always with a word or a sign next to them |
| `back`, `fresh` | violet, orange | lighter violet, orange | the two parts of a chart: who came back, and who is new. They are told apart also by people who see colours differently |
| `note`, `pen` | the colour of the note, dark ink | the same | sticky notes keep their colour at night |

- **A track owns a colour.** `track.ts` names it, `data-note="blue"` on an element sets it, and then `bg-note`, `.marker` and the tabs inside follow. There are seven: yellow, blue, pink, green, violet, orange, teal. Interviews are green.
- **The strong green (`pass`) as a button means a call**: the way to the interview in the bar, "Pick up" and "Join the call". Nothing else looks like this, so that it stands out on every page. The only other colour in the bar is the yellow cup, which leads to the support page. Its steam moves while you point at it.
- **A role has the colour of its plate**, through `data-plate="backend"`: strong yellow, blue and green. It is only for the bar and the rack, never for a note.
- On a note, all pens are dark, in both themes. The class `note` takes care of it.
- `src/design/styles.test.ts` measures the contrast of every pen on every ground, in both themes. Text needs at least 4.5 to 1.

## Type

- **Figtree** for text and titles. Titles are heavy and tight: `title`.
- **Caveat** for handwriting: `hand`. Labels, remarks, numbers on notes. Never for a sentence that somebody has to read to go on.
- **Geist Mono** for code.

## Building blocks

| Block | Use it for |
| --- | --- |
| `Note` | One thing you can open. It straightens, lifts and folds its corner when you point at it |
| `CardNote` | An exercise as a note, with its picture and your progress. It grows into its page |
| `Frame` | An area of the board with a name on its edge |
| `Selected` | The one most important thing on a page, in the frame of a drawing tool |
| `Barbell`, `Rack`, `MiniBar` | What somebody trains for, as plates on a bar. The rack has the plates to choose from, and each one is a checkbox. The small bar is for the menu |
| `CodeField` | The code from an email, as six plates on a bar (`features/account/`). One real field lies on top, so pasting and the suggestion of a phone work. The right code lifts the bar |
| `sheet` | A white sheet with a dark edge, for text, forms and tools |
| `Folder` | A sheet with index tabs |
| `Tabs` | Index tabs across a page. Each one has an address |
| `tab` | One index tab in the colour of the track, for a `Folder` and for `Tabs`. The open one stands higher and belongs to the board |
| `hang` | A topic that hangs from the bar at the top. The open one hangs lower. One that comes later is grey, with a dashed edge |
| `Strip` | A row of links that may be wider than a phone. It scrolls to the one that is open |
| `Pills` | One choice out of a few. The dark part glides to it |
| `workspace` | A page that fills the window with one or more sheets. Put `data-full` on it, and the footer and the row of topics hide |
| The way back | At the left of the bar, in the colour of its topic. It says where it leads, and comes by itself ([architecture.md](docs/architecture.md#what-a-visitor-sees)). Do not put another one on a page |
| `call` | The whole window for a video call. People, words and notes have a column of their own, so nothing lies on the work next to it. On a small screen, notes and work take turns. The bar at the top hides |
| `Caller`, `Mirror` | The people on a call, as tiles with a name (`features/interview/Stage.tsx`). The tile of the interviewer says what they do, in words and with their face |
| `Face` | The drawn head of an interviewer. All of them have the same lines, and differ in hair, colours and details. They are invented, and the page about interviews says so |
| `Diagram` | Boxes and arrows that you can drag. Requests travel along the lines |
| `Phone`, `Place`, `Road`, `Packet`, `Gauge`, `Words` | The parts of a simulator, on a stage of 600 by 400 (`stage.tsx`). They are drawn anew at every moment, so they take a time and not an animation |
| `Drawn`, `Arrow`, `Tick`, `Cross`, `Tally` | Lines that a pen draws |
| `Pointer` | The cursor of somebody, with a name |
| `Columns`, `Bars` | Charts of the front desk (`features/admin/chart.tsx`). Columns for days or hours, bars for a list with names. Each has its numbers as a text or a table, too |
| `Paper` | The note at the entrance, below the topics (`features/news/News.tsx`). At most one at a time |
| `SetDone` | The note after every five solved problems, in the corner (`features/support/`). It celebrates first, and asks second. It never covers an exercise or a call, and nobody has to close it to go on |
| `Things`, `shelves` | What people gave, drawn on the shelves of the wall. A free place is dashed (`ghost`), and gets its colours when you point at it |
| `Stamp` | "Solved", or "Called it" for a right guess. Once, for something you earned. It covers no text |
| `.marker` | A text marker behind one or two key words |
| `btn`, `btn-primary`, `field`, `slider` | Buttons and fields. One primary button in each place |
| `btn-call`, `Round` | The green button of a call, and the round ones below a picture |
| `Icon` | A small sign in a button. The button needs a name for people who cannot see it |

## Motion

- Plates slide onto the bar from outside, topics drop from it, notes stick on one after the other, ticks are drawn one by one, dropped notes bounce, and the new theme spreads from its switch.
- Springs for things that you move or trigger. Loops only in the small pictures of the exercises (`scene.tsx`), which rest while you do not see them, at the top of the start page, and where somebody is there for you: faces blink and move their mouth, circles spread around a person who calls (`ringing`), and a dot pulses on the green button. That dot rests while you solve something. On the wall, what is fresh steams.
- `data-state` on a tile moves the face in it: resting, listening, speaking, thinking, looking, nodding.
- **Everything can stand still.** The "Calm" switch and the setting of your system turn all motion off. In CSS that happens by itself. In a component, ask `useCalm()` and pass `initial={calm ? false : …}`. A page must make sense without motion.

## Words

- Speak to one person, in short sentences. Say what happens next: "This opens when every check passes."
- Buttons say what they do: "Run checks", "Turn it over". Titles of exercises tell a story: "The list that lied".
- An error says what is wrong and what to do. It never blames.
- No invented numbers. If there is no progress yet, say what will be there.

## Before you finish

- Look at the page by day and at night, on 1440, 820 and 390 pixels, and once with "Calm".
- Nothing scrolls sideways, except the map, long lines of code, and rows of tabs on a phone.
- The bar at the top has room for three plates and the way to the interview from 320 pixels on, for the cup ("Buy me a coffee") from 352, and for the button "Sign in" from 1104. Next to a way back, the plates show from 1024. If it gets narrow, the name in the way back becomes shorter, and nothing else.
- On a call, draw and type yourself while the interviewer talks, on every size.
- Everything works with the keyboard, and the focus is visible.
- Colour is never the only sign.
