# Design system

A quiet, dark engineering workspace. Tokens live in `src/styles.css`; use them, not raw colours.

- **Surfaces:** `canvas` → `panel` → `raised`. Hierarchy comes from this ladder and 1px `line` borders. No card shadows.
- **Text:** `ink` for content, `muted` for supporting text, `faint` for metadata.
- **Accent:** amber, only for the primary action, focus, active tab and the twist. One accent per module; JavaScript is amber.
- **Status:** `pass` and `fail` are always paired with a word or symbol, never colour alone.
- **Type:** Geist Sans for prose, Geist Mono for code, case numbers and API names. Headings use tight tracking and medium weight.
- **Layout:** missions are a numbered case log, not a card grid. The workspace is brief on the left, code and results on the right; it stacks on small screens.
- **Motion:** only when something is revealed, such as a twist. Respect reduced motion.
