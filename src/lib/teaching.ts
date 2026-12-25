export type Block =
  | string
  /** A piece of code to read. It is TypeScript, if nothing else is said. */
  | { code: string; language?: string }
  /** What some code prints. Lines in brackets are what somebody does. */
  | { console: string }
  /** A complete example that opens in the lab: a React app, or plain JavaScript that fills `#root`. */
  | { run: string; file: 'App.tsx' | 'index.js' }
  | { list: string[]; ordered?: boolean }
  | { table: string[][] }
  /** Where the animated picture of the chapter belongs. */
  | { picture: true }
export type Example = Extract<Block, { run: string }>
/** In a console, a line in brackets is what somebody does: `(click "Add")`. */
export const isStep = (line: string) => line.startsWith('(')
export type Teaching = { topic: string; intro: string; steps: { title: string; blocks: Block[] }[] }

/**
 * Reads a `learn.md`: `# Topic`, an introduction, then `## Step` sections with paragraphs, lists, tables and code.
 * Code that starts with "```tsx run" or "```js run" gets a button that opens it in the lab.
 * `[picture]` on a line of its own places the picture.
 */
export function parseTeaching(markdown: string): Teaching {
  const [head = '', ...sections] = markdown.split(/^## /m)
  const [topic = '', ...intro] = head.trim().split('\n')
  return {
    topic: topic.replace(/^# /, ''),
    intro: intro.join(' ').trim(),
    steps: sections.map((section) => {
      const end = section.indexOf('\n')
      return { title: section.slice(0, end).trim(), blocks: parseBlocks(section.slice(end)) }
    }),
  }
}

/** Reads an answer from the AI, also while it is still being written. It may use headings, other bullets, and lists without an empty line before them. */
export function parseAnswer(text: string) {
  const tidy = (part: string) =>
    part
      .replace(/^#+ (.+)$/gm, (_, title: string) => `\n**${title.replaceAll('**', '')}**\n`)
      .replace(/^[ \t]*[-*•] /gm, '- ')
      .replace(/^[ \t]*(\d+)[.)] /gm, '$1. ')
      .replace(/^(?!- |\d+\. |\|)(.+)\n(?=- |1\. |\|)/gm, '$1\n\n')
  return parseBlocks(text.split(/^```/m).map((part, i) => (i % 2 ? part : tidy(part))).join('```'))
}

function parseBlocks(text: string) {
  // Every second part is a code block, because the fences surround it.
  return text.split(/^```/m).flatMap((part, i): Block[] => {
    if (i % 2) {
      const end = part.indexOf('\n')
      const kind = part.slice(0, end)
      const code = part.slice(end + 1).trimEnd()
      if (kind === 'console') return [{ console: code }]
      return [kind.endsWith(' run') ? { run: code, file: kind.startsWith('js') ? 'index.js' : 'App.tsx' } : { code, language: /^(css|html)$/.exec(kind)?.[0] }]
    }
    return part.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p): Block => {
      if (p === '[picture]') return { picture: true }
      if (p.startsWith('- ')) return { list: p.slice(2).split(/\n- /) }
      if (p.startsWith('1. ')) return { list: p.slice(3).split(/\n\d+\. /), ordered: true }
      if (p.startsWith('|')) return { table: p.split('\n').filter((row) => !row.startsWith('| ---')).map((row) => row.split('|').slice(1, -1).map((cell) => cell.trim())) }
      return p.replaceAll('\n', ' ')
    })
  })
}
