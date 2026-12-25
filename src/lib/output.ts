const files = import.meta.glob<string>('/src/tracks/*/{output,questions}.md', { query: '?raw', import: 'default' })

// Questions that belong to no exercise. They load when somebody opens their tab. Nothing, if the topic has none.
/** The tab "Output-based magic": `src/tracks/<track>/output.md`. */
export const outputOf = (track: string) => files[`/src/tracks/${track}/output.md`]
/** More questions for the tab "Rapid fire": `src/tracks/<track>/questions.md`. */
export const questionsOf = (track: string) => files[`/src/tracks/${track}/questions.md`]
