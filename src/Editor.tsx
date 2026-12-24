import * as monaco from 'monaco-editor/editor'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import 'monaco-editor/features/register.all'
// Syntax highlighting only. The TypeScript service is left out so nothing can suggest code.
import 'monaco-editor/languages/definitions/javascript/register'
import 'monaco-editor/languages/definitions/typescript/register'
import { useEffect, useRef, useState } from 'react'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

monaco.editor.defineTheme('casework', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '85847f' },
    { token: 'keyword', foreground: 'f2a93b' },
    { token: 'string', foreground: '9ccfa8' },
    { token: 'number', foreground: 'e8b9a0' },
  ],
  colors: { 'editor.background': '#111113', 'editor.lineHighlightBackground': '#19191c', 'editorLineNumber.foreground': '#5a5954' },
})

type Props = { value: string; language?: 'javascript' | 'typescript'; readOnly?: boolean; compare?: string; onChange?: (code: string) => void; onRun?: () => void }

/** Uncontrolled after mount: change `key` to load different code. Lines that `compare` does not have are highlighted. */
export function Editor({ value, language = 'javascript', readOnly = false, compare, onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef({ onChange, onRun })
  useEffect(() => {
    latest.current = { onChange, onRun }
  })

  useEffect(() => {
    const editor = monaco.editor.create(host.current!, {
      value,
      readOnly,
      language,
      theme: 'casework',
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
    return () => {
      change.dispose()
      editor.getModel()?.dispose()
      editor.dispose()
    }
    // Mount once per key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={host} className="h-full" />
}

/** Highlighted code for reading. Shows plain text until the colours are ready. */
export function CodeBlock({ code }: { code: string }) {
  const [html, setHtml] = useState<string>()
  useEffect(() => {
    let active = true
    void monaco.editor.colorize(code, 'typescript', {}).then((colored) => active && setHtml(colored))
    return () => {
      active = false
    }
  }, [code])
  const className = 'casework overflow-x-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre'
  // Monaco escapes the code. That matters, because Claude writes some of it.
  return html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : <pre className={className}>{code}</pre>
}
