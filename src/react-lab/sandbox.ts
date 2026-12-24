import { configure, fireEvent, screen, waitFor, within } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import * as jsxDevRuntime from 'react/jsx-dev-runtime'
import * as jsxRuntime from 'react/jsx-runtime'
import { transform } from 'sucrase'
import { runSuite, type Check } from '../runner/harness'
import type { Files } from '.'

const LIBRARIES: Record<string, unknown> = {
  react: React,
  'react-dom': ReactDOM,
  'react/jsx-runtime': jsxRuntime,
  'react/jsx-dev-runtime': jsxDevRuntime,
}

// The default message prints the whole page.
configure({ getElementError: (message) => new Error(message?.split('\n')[0]) })

/** Removes types and JSX. Types are not checked, so a type mistake never blocks a run. */
export function compile(files: Files): Files {
  return Object.fromEntries(
    Object.entries(files).map(([path, source]) => {
      try {
        const options = { transforms: ['typescript' as const, 'jsx' as const, 'imports' as const], jsxRuntime: 'automatic' as const, production: !import.meta.env.DEV }
        return [path, transform(source, options).code]
      } catch (error) {
        throw new Error(`${path}: ${error instanceof Error ? error.message : error}`)
      }
    }),
  )
}

type Overrides = Record<string, Record<string, unknown>>

/** A tiny module system. Each call starts with fresh modules, so no state leaks between tests. */
function load(compiled: Files, entry: string, overrides: Overrides) {
  const cache: Record<string, { exports: Record<string, unknown> }> = {}

  function resolve(from: string, request: string) {
    const parts = from.split('/').slice(0, -1)
    for (const part of request.split('/')) {
      if (part === '..') parts.pop()
      else if (part !== '.') parts.push(part)
    }
    const base = parts.join('/')
    const path = [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`].find((p) => p in compiled)
    if (!path) throw new Error(`${from}: cannot find "${request}"`)
    return path
  }

  function evaluate(path: string) {
    if (cache[path]) return cache[path].exports
    const module = (cache[path] = { exports: {} as Record<string, unknown> })
    const require = (request: string) => {
      if (LIBRARIES[request]) return LIBRARIES[request]
      if (!request.startsWith('.')) throw new Error(`${path}: "${request}" is not available. Only React and your own files are.`)
      return evaluate(resolve(path, request))
    }
    new Function('require', 'module', 'exports', `${compiled[path]}\n//# sourceURL=${path}`)(require, module, module.exports)
    for (const [name, value] of Object.entries(overrides[path] ?? {})) {
      Object.defineProperty(module.exports, name, { value, enumerable: true, configurable: true })
    }
    return module.exports
  }
  return evaluate(entry)
}

let root: Root | undefined
let crash: unknown

export function show(compiled: Files, { overrides = {}, strict = false }: { overrides?: Overrides; strict?: boolean } = {}) {
  root?.unmount()
  document.body.innerHTML = '<div id="root"></div>'
  crash = undefined

  const App = load(compiled, 'App.tsx', overrides).default as React.ComponentType
  if (!App) throw new Error('App.tsx must have a default export')
  root = createRoot(document.getElementById('root')!, { onUncaughtError: (error) => void (crash = error) })
  const app = React.createElement(App)
  ReactDOM.flushSync(() => root!.render(strict ? React.createElement(React.StrictMode, null, app) : app))
  if (crash) throw crash
}

export async function check(files: Files, tests: string, stage: 1 | 2, onCheck?: (check: Check) => void) {
  const compiled = compile(files)
  const user = userEvent.setup()
  const scope = {
    /** Starts the app again. `overrides` replaces exports, such as { 'api.ts': { login } }. */
    mount: (overrides?: Overrides) => show(compiled, { overrides }),
    user,
    screen,
    within,
    waitFor,
    fireEvent,
  }
  return runSuite(tests, {
    stage,
    scope,
    timeout: 5000,
    // A crash explains a failure better than the missing element it caused.
    onCheck: (result) => {
      if (!result.pass && crash) result.error = `The app crashed: ${crash instanceof Error ? crash.message : crash}`
      onCheck?.(result)
    },
  })
}
