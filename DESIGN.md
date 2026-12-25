# Design system

A dark engineering workspace where motion shows how code behaves. Tokens live in `src/styles.css`; use them, not raw colours.

- **Surfaces:** `canvas` → `panel` → `raised`, with 1px `line` borders. No card shadows.
- **Text:** `ink` for content, `muted` for supporting text, `faint` for metadata.
- **Colour:** each mission owns a hue. Wrap its UI in `hue(slug)` and every accent utility follows. Amber is the default.
- **Status:** `pass` and `fail` are always paired with a word, never colour alone.
- **Type:** Bricolage Grotesque for headings and stories, Geist Sans for text, Geist Mono for code.
- **Missions:** illustrated cards. The scene shows the problem, never the solution.
- **Workspace:** brief on the left, code and results on the right; stacks on small screens. The React Lab adds file tabs and a white live preview, because practice apps bring their own styles.
- **React story:** three tabs, Learn, Practise and Interview, with the lab or the official docs beside them. Each part owns a hue (`part-1` to `part-6`). Moving pictures are data: steps, tree, timeline or folders (`src/learn/visuals.tsx`). Lesson code has almost no class names, because `demo.css` styles plain elements.
- **Mock interview:** the call on the left, the shared screen on the right: an editor, a whiteboard or a running app. Moving bars and a word show whose turn it is (`src/ai/Presence.tsx`). The last question is large, earlier ones step back. Each round owns a hue. The interviewer is a person at the same desk: a cursor with their name, violet lines on the whiteboard, and "sees this" or "is looking" above it. The lobby plays a short picture of the round (`src/ai/Glance.tsx`). By voice, an answer goes out by itself after a pause. For the last three seconds, the button counts down, and "Wait" stops it. In the lobby, chips without a border exclude each other, and chips with a border and a "+" can be on together.
- **Text from an AI:** laid out like a lesson, with an accent line on its left where it follows your own work.
- **Motion:** springs for things you move or trigger, loops only for scenes and the home event loop. Must have a purpose: explain, confirm or guide. Everything respects reduced motion, and long loops can be paused.
