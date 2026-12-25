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
| `note`, `pen` | the colour of the note, dark ink | the same | sticky notes keep their colour at night |

- **A track owns a colour.** `track.ts` names it, `data-note="blue"` on an element sets it, and then `bg-note`, `.marker` and the tabs inside follow. There are seven: yellow, blue, pink, green, violet, orange, teal. Interviews are green.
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
| `sheet` | A white sheet with a dark edge, for text, forms and tools |
| `Folder` | A sheet with index tabs |
| `tab` | An index tab in the colour of the track, for a `Folder` and for the page of a topic. The open one stands higher and belongs to the board |
| `Pills` | One choice out of a few. The dark part glides to it |
| `workspace` | A page that fills the window with one or more sheets. Put `data-full` on it, and the footer hides |
| `Diagram` | Boxes and arrows that you can drag. Requests travel along the lines |
| `Phone`, `Place`, `Road`, `Packet`, `Gauge`, `Words` | The parts of a simulator, on a stage of 600 by 400 (`stage.tsx`). They are drawn anew at every moment, so they take a time and not an animation |
| `Drawn`, `Arrow`, `Tick`, `Cross`, `Tally` | Lines that a pen draws |
| `Pointer` | The cursor of somebody, with a name |
| `Stamp` | "Solved". Once, for something you earned |
| `.marker` | A text marker behind one or two key words |
| `btn`, `btn-primary`, `field`, `slider` | Buttons and fields. One primary button in each place |

## Motion

- Notes stick on one after the other, ticks are drawn one by one, dropped notes bounce, and the new theme spreads from its switch.
- Springs for things that you move or trigger. Loops only in the small pictures of the exercises (`scene.tsx`), which rest while you do not see them, and at the top of the start page.
- **Everything can stand still.** The "Calm" switch and the setting of your system turn all motion off. In CSS that happens by itself. In a component, ask `useCalm()` and pass `initial={calm ? false : …}`. A page must make sense without motion.

## Words

- Speak to one person, in short sentences. Say what happens next: "This opens when every check passes."
- Buttons say what they do: "Run checks", "Turn it over". Titles of exercises tell a story: "The list that lied".
- An error says what is wrong and what to do. It never blames.
- No invented numbers. If there is no progress yet, say what will be there.

## Before you finish

- Look at the page by day and at night, on 1440, 820 and 390 pixels, and once with "Calm".
- Nothing scrolls sideways, except the map and long lines of code.
- Everything works with the keyboard, and the focus is visible.
- Colour is never the only sign.
