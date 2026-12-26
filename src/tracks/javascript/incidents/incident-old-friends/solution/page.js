import { read, write } from './words.js'

export function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

/** The page, for the words in this storage. */
export function page(storage) {
  let words = read(storage)
  if (!words) return newer()
  const list = el('ul', { className: 'divide-y divide-slate-200 rounded-2xl border border-slate-200 empty:hidden' })
  const input = el('input', { id: 'word', className: 'min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2' })

  function show() {
    list.replaceChildren(...words.map(({ text, level }) =>
      el('li', { className: 'flex justify-between px-4 py-2.5' }, el('b', {}, text), el('span', { className: 'text-slate-600' }, `Level ${level}`)),
    ))
  }

  function add(event) {
    event.preventDefault()
    const text = input.value.trim()
    if (!text) return
    words = [...words, { text, level: 0 }]
    write(storage, words)
    input.value = ''
    show()
  }

  show()
  return el('main', { className: 'mx-auto max-w-lg space-y-4 p-5 text-slate-900' },
    el('h1', { className: 'text-2xl font-bold' }, 'My words'),
    list,
    el('form', { onsubmit: add, className: 'space-y-1.5' },
      el('label', { htmlFor: 'word', className: 'text-sm' }, 'New word'),
      el('div', { className: 'flex gap-2' }, input, el('button', { className: 'rounded-xl bg-slate-900 px-5 font-semibold text-white' }, 'Add')),
    ),
  )
}

const newer = () =>
  el('p', { role: 'alert', className: 'm-5 rounded-2xl bg-amber-100 px-4 py-3 text-amber-950' },
    el('b', {}, 'A newer version has saved your words'), '. They are safe. Please come back in a few minutes.',
  )
