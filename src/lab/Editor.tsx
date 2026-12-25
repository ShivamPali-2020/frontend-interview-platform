import * as monaco from 'monaco-editor/editor'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import 'monaco-editor/features/register.all'
// Syntax highlighting only. The TypeScript service is left out so nothing can suggest code.
import 'monaco-editor/languages/definitions/css/register'
import 'monaco-editor/languages/definitions/html/register'
import 'monaco-editor/languages/definitions/javascript/register'
import 'monaco-editor/languages/definitions/typescript/register'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTheme } from '@/design/look'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

/** Monaco takes only fixed colours, so the ones of `styles.css` are repeated here. */
const theme = (base: 'vs' | 'vs-dark', c: Record<'paper' | 'line' | 'number' | 'comment' | 'keyword' | 'string' | 'value' | 'selection', string>) => ({
  base,
  inherit: true,
  rules: [
    { token: 'comment', foreground: c.comment },
    { token: 'keyword', foreground: c.keyword },
    { token: 'string', foreground: c.string },
    { token: 'number', foreground: c.value },
    { token: 'regexp', foreground: c.value },
    { token: 'invalid', foreground: c.value },
    { token: 'delimiter.html', foreground: c.comment },
    ...['tag', 'tag.css', 'tag.html'].map((token) => ({ token, foreground: c.keyword })),
    ...['attribute.name', 'attribute.name.css', 'attribute.name.html'].map((token) => ({ token, foreground: c.value })),
    ...['attribute.value', 'attribute.value.css', 'attribute.value.html', 'attribute.value.number.css', 'attribute.value.unit.css', 'attribute.value.hex.css', 'string.html'].map((token) => ({ token, foreground: c.string })),
  ],
  colors: {
    'editor.background': `#${c.paper}`,
    'editor.lineHighlightBackground': `#${c.line}`,
    'editorLineNumber.foreground': `#${c.number}`,
    'editor.selectionBackground': `#${c.selection}`,
    'editorCursor.foreground': `#${c.keyword}`,
  },
})
monaco.editor.defineTheme('day', theme('vs', { paper: 'ffffff', line: 'f6f5fa', number: '8a8896', comment: '6d6b78', keyword: '6a48f5', string: '08744f', value: 'b3420a', selection: 'dfd8ff' }))
monaco.editor.defineTheme('night', theme('vs-dark', { paper: '282732', line: '302f3b', number: '8d8a9c', comment: 'a19eaf', keyword: 'b8a6ff', string: '8fe0b8', value: 'ffc58a', selection: '4a4370' }))

function useMonacoTheme() {
  const theme = useTheme()
  // One theme for all editors on the page.
  useLayoutEffect(() => monaco.editor.setTheme(theme), [theme])
  return theme
}

/** By the end of its name. */
export const languageOf = (file: string) => (/\.(css|html)$/.exec(file)?.[1] ?? 'typescript')

type Props = {
  value: string
  language?: string
  readOnly?: boolean
  compare?: string
  /** What somebody else has written here until now. Every new piece appears below your lines. */
  added?: string[]
  onChange?: (code: string) => void
  onRun?: () => void
}

/** Uncontrolled after mount: change `key` to load different code. Lines that `compare` does not have are highlighted. */
export function Editor({ value, language = 'javascript', readOnly = false, compare, added = [], onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const open = useRef<monaco.editor.IStandaloneCodeEditor>(undefined)
  const seen = useRef(added.length)
  const theme = useMonacoTheme()
  const latest = useRef({ onChange, onRun })
  useEffect(() => {
    latest.current = { onChange, onRun }
  })

  useEffect(() => {
    const editor = monaco.editor.create(host.current!, {
      value,
      readOnly,
      language,
      theme,
      ariaLabel: readOnly ? 'Reference solution' : 'Your solution',
      automaticLayout: true,
      fontFamily: 'Geist Mono Variable, monospace',
      fontSize: 14,
      lineHeight: 22,
      tabSize: 2,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      padding: { top: 16 },
      quickSuggestions: false,
      suggestOnTriggerCharacters: false,
      wordBasedSuggestions: 'off',
      parameterHints: { enabled: false },
      inlineSuggest: { enabled: false },
    })
    if (compare !== undefined) {
      const old = new Set(compare.split('\n').map((line) => line.trim()))
      const changed = value.split('\n').flatMap((line, i) => (old.has(line.trim()) ? [] : i + 1))
      editor.createDecorationsCollection(changed.map((line) => ({ range: new monaco.Range(line, 1, line, 1), options: { isWholeLine: true, className: 'changed-line' } })))
      if (changed[0]) editor.revealLineNearTop(changed[0])
    }
    const change = editor.onDidChangeModelContent(() => latest.current.onChange?.(editor.getValue()))
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => latest.current.onRun?.())
    void document.fonts.ready.then(() => monaco.editor.remeasureFonts())
    open.current = editor
    return () => {
      change.dispose()
      editor.getModel()?.dispose()
      editor.dispose()
    }
    // Mount once per key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    for (const lines of added.slice(seen.current)) append(open.current!, lines)
    seen.current = added.length
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [added.length])

  return <div ref={host} className="h-full" />
}

/** Writes below everything else. Whoever is typing keeps their place, and can take the lines back as one step. */
function append(editor: monaco.editor.IStandaloneCodeEditor, lines: string) {
  const model = editor.getModel()!
  const code = model.getValue()
  const mine = editor.getSelection()!
  const end = model.getFullModelRange().getEndPosition()
  const last = model.getPositionAt(code.trimEnd().length)
  // Empty lines at the end go, unless you are about to write there.
  const start = last.isBefore(mine.getEndPosition()) ? end : last
  editor.pushUndoStop()
  editor.executeEdits('somebody else', [{ range: monaco.Range.fromPositions(start, end), text: `${code.trim() && '\n\n'}${lines}\n` }], () => [mine])
  editor.pushUndoStop()
  const first = start.lineNumber + (code.trim() ? 2 : 0)
  editor.createDecorationsCollection([{ range: new monaco.Range(first, 1, model.getLineCount() - 1, 1), options: { isWholeLine: true, className: 'changed-line' } }])
  if (!editor.hasTextFocus()) editor.revealLineNearTop(first)
}

/** Highlighted code for reading. Shows plain text until the colours are ready. */
export function CodeBlock({ code, language = 'typescript' }: { code: string; language?: string }) {
  const [html, setHtml] = useState<string>()
  const theme = useMonacoTheme()
  useEffect(() => {
    let active = true
    void monaco.editor.colorize(code, language, {}).then((colored) => active && setHtml(colored))
    return () => {
      active = false
    }
    // Every theme numbers its colours differently.
  }, [code, language, theme])
  const className = 'overflow-x-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre'
  // Monaco escapes the code. That matters, because an AI writes some of it.
  return html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : <pre className={className}>{code}</pre>
}
