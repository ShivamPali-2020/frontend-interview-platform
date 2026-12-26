import { configure, fireEvent, screen, waitFor, within } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import * as Toolkit from '@reduxjs/toolkit'
import * as ToolkitQuery from '@reduxjs/toolkit/query/react'
import * as React from 'react'
import * as ReactDOM from 'react-dom'
import * as ReactDOMClient from 'react-dom/client'
import * as ReactDOMServer from 'react-dom/server'
import * as ReactRedux from 'react-redux'
import * as ReactRouter from 'react-router'
import * as Zustand from 'zustand'
import * as ZustandMiddleware from 'zustand/middleware'
import * as ZustandShallow from 'zustand/react/shallow'
import * as jsxDevRuntime from 'react/jsx-dev-runtime'
import * as jsxRuntime from 'react/jsx-runtime'
import { transform } from 'sucrase'
import { addScript } from './errors'
import { lendFocus } from './focus'
import { runSuite, type Check } from './harness'
import { guardLoops, tick } from './loops'
import type { Files } from '@/lib/content'

const LIBRARIES: Record<string, unknown> = {
  react: React,
  'react-dom': ReactDOM,
  'react-dom/client': ReactDOMClient,
  'react-dom/server': ReactDOMServer,
  'react/jsx-runtime': jsxRuntime,
  'react/jsx-dev-runtime': jsxDevRuntime,
  'react-router': ReactRouter,
  'react-redux': ReactRedux,
  '@reduxjs/toolkit': Toolkit,
  '@reduxjs/toolkit/query/react': ToolkitQuery,
  zustand: Zustand,
  'zustand/middleware': ZustandMiddleware,
  'zustand/react/shallow': ZustandShallow,
}

// The default message prints the whole page.
configure({ getElementError: (message) => new Error(message?.split('\n')[0]) })

/** Removes types and JSX, and makes endless loops harmless. Types are not checked, so a type mistake never blocks a run. */
export function compile(files: Files): Files {
  return Object.fromEntries(
    Object.entries(files).map(([path, source]) => {
      try {
        if (path === SCRIPT) return [path, guardLoops(source, '__tick')]
        const options = { transforms: ['typescript' as const, 'jsx' as const, 'imports' as const], jsxRuntime: 'automatic' as const }
        // Sucrase turns `export const { a } = b` into `({ … } = b)`. Without a semicolon, the line before would call it.
        const safe = source.replace(/^export (const|let|var) (?=[{[])/gm, ';$&')
        return [path, guardLoops(transform(safe, options).code, '__tick')]
      } catch (error) {
        throw new Error(`${path}: ${error instanceof Error ? error.message : error}`)
      }
    }),
  )
}

/** A script as on any page, and no module. */
const SCRIPT = 'script.js'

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
      if (!request.startsWith('.')) throw new Error(`${path}: "${request}" is not available here. The lab has React, React Router, Redux Toolkit, Zustand and your own files.`)
      return evaluate(resolve(path, request))
    }
    new Function('require', 'module', 'exports', '__tick', `${compiled[path]}\n//# sourceURL=${path}`)(require, module, module.exports, tick)
    for (const [name, value] of Object.entries(overrides[path] ?? {})) {
      Object.defineProperty(module.exports, name, { value, enumerable: true, configurable: true })
    }
    return module.exports
  }
  return evaluate(entry)
}

let root: ReactDOMClient.Root | undefined
let crash: unknown

export function show(compiled: Files, { overrides = {}, strict = false }: { overrides?: Overrides; strict?: boolean } = {}) {
  root?.unmount()
  document.body.innerHTML = '<div id="root"></div>'
  crash = undefined
  // React keeps a `<style href>` for good, and remembers it at the document. After an edit, the old one would win.
  document.head.querySelectorAll('[data-precedence]').forEach((style) => style.remove())
  for (const key of Object.keys(document)) if (key.startsWith('__reactResources')) Reflect.deleteProperty(document, key)

  if (SCRIPT in compiled) {
    Object.assign(window, { __tick: tick })
    return addScript(compiled[SCRIPT]!)
  }
  // Plain JavaScript examples have no component. They fill the page themselves.
  if (!('App.tsx' in compiled)) return void load(compiled, 'index.js', overrides)

  const App = load(compiled, 'App.tsx', overrides).default as React.ComponentType
  if (!App) throw new Error('App.tsx must have a default export')
  root = ReactDOMClient.createRoot(document.getElementById('root')!, { onUncaughtError: (error) => void (crash = error) })
  const app = React.createElement(App)
  ReactDOM.flushSync(() => root!.render(strict ? React.createElement(React.StrictMode, null, app) : app))
  if (crash) throw crash
}

export async function check(files: Files, tests: string, stage: 1 | 2, onCheck?: (check: Check) => void) {
  const compiled = compile(files)
  await lendFocus()
  const user = userEvent.setup()
  const scope = {
    /** Starts the app again. `overrides` replaces exports, such as { 'api.ts': { login } }. */
    mount: (overrides?: Overrides) => show(compiled, { overrides }),
    /** The code itself, for the few checks about structure. */
    files,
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
