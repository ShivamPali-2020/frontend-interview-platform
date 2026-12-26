import { importRows } from './importer.js'
import { files, rowsOf } from './school.js'

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

const number = (n) => n.toLocaleString('en')
let controller

const file = el('select', { className: 'rounded-lg border border-slate-300 px-2 py-1.5' }, ...Object.keys(files).map((name) => el('option', {}, name)))
const start = el('button', { textContent: 'Import', className: 'rounded-full bg-slate-900 px-5 py-2 font-semibold text-white disabled:opacity-40', onclick: run })
const cancel = el('button', { textContent: 'Cancel', disabled: true, className: 'rounded-full border border-slate-400 px-5 py-2 font-semibold disabled:opacity-40', onclick: () => controller.abort() })
const bar = el('progress', { value: 0, className: 'h-3 w-full' })
const status = el('p', { role: 'status', className: 'tabular-nums' }, 'Nothing imported yet')

async function run() {
  const rows = rowsOf(file.value)
  controller = new AbortController()
  start.disabled = true
  cancel.disabled = false
  bar.max = rows.length
  try {
    const pupils = await importRows(rows, (done) => {
      bar.value = done
      status.textContent = `${number(done)} of ${number(rows.length)} rows`
    }, controller.signal)
    status.textContent = `${number(pupils.length)} pupils imported`
  } catch {
    status.textContent = 'Cancelled. Nothing was imported'
  }
  start.disabled = false
  cancel.disabled = true
}

document.getElementById('root').append(
  el('main', { className: 'mx-auto max-w-lg space-y-4 p-5 text-slate-900' },
    el('h1', { className: 'text-2xl font-bold' }, 'New pupils'),
    el('label', { className: 'flex items-center gap-2 text-sm' }, 'File', file),
    el('div', { className: 'flex gap-3' }, start, cancel),
    bar,
    status,
  ),
)
