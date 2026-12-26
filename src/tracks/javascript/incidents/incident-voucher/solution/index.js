import { codesIn, isCode } from './codes.js'
import { sell } from './shop.js'
import { worthOf } from './worth.js'

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

const input = el('input', { id: 'text', className: 'min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2' })
const list = el('ol', { className: 'divide-y divide-slate-200 rounded-2xl border border-slate-200 empty:hidden' })

async function check(code) {
  const answer = el('span', { textContent: '…' })
  list.append(el('li', { className: 'flex flex-wrap gap-x-2 px-4 py-2.5' }, el('b', { className: 'font-mono' }, code), answer))
  if (!isCode(code)) return (answer.textContent = 'is no code')
  const worth = await worthOf(code)
  answer.textContent = worth ? `is worth ₹ ${worth}` : 'is unknown'
}

function submit(event) {
  event.preventDefault()
  const text = input.value.trim().toUpperCase()
  if (!text) return
  const codes = codesIn(text)
  for (const code of codes.length ? codes : [text]) check(code)
}

document.getElementById('root').append(
  el('main', { className: 'mx-auto max-w-lg space-y-4 p-5 text-slate-900' },
    el('h1', { className: 'text-2xl font-bold' }, 'Vouchers'),
    el('form', { onsubmit: submit, className: 'space-y-1.5' },
      el('label', { htmlFor: 'text', className: 'text-sm' }, 'Code or email'),
      el('div', { className: 'flex gap-2' }, input, el('button', { className: 'rounded-xl bg-slate-900 px-5 font-semibold text-white' }, 'Check')),
    ),
    list,
    el('button', { className: 'text-sm font-semibold underline', onclick: () => sell('HOL-7710', 750) }, 'The till sells HOL-7710'),
  ),
)
