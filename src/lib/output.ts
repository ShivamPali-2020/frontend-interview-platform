const files = import.meta.glob<string>('/src/tracks/*/output.md', { query: '?raw', import: 'default' })

/** The questions of the tab "Output-based magic", `src/tracks/<track>/output.md`. They load when somebody opens it. Nothing, if the topic has none. */
export const outputOf = (track: string) => files[`/src/tracks/${track}/output.md`]
