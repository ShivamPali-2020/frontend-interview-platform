import { useId, useState } from 'react'
import { Cross, Tick } from '@/design/board'
import { fit, useRoom } from '@/lab/window'
import type { Files } from '@/lib/content'
import type { Draws } from './load'
import { HIGH, pageOf, WIDE } from './page'

/** You choose the picture that the browser will draw. All of them are real pages. Some have a line more, so that they look like a common mistake. */
export function Pictures({ puzzle: { files, looks, right }, onEnd }: { puzzle: Draws; onEnd: (right: boolean) => void }) {
  const [choice, setChoice] = useState<string>()
  const [drawn, setDrawn] = useState(false)
  const name = useId()
  return (
    <fieldset>
      <legend className="hand mb-3 text-2xl text-accent">{drawn ? 'The browser draws the one with the tick' : 'Choose your picture'}</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        {looks.map(({ say, css }, i) => (
          <label key={say} className={`relative block transition-opacity duration-500 has-focus-visible:rounded-[18px] has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent ${drawn ? (say === right || say === choice ? '' : 'opacity-45') : 'cursor-pointer'}`}>
            <input type="radio" name={name} className="peer sr-only" checked={choice === say} disabled={drawn} onChange={() => setChoice(say)} />
            <span className={`sheet block overflow-hidden transition-transform duration-500 ease-spring ${choice === say ? 'outline-3 outline-offset-3 outline-you' : 'peer-enabled:hover:-translate-y-1'} ${drawn && say === right ? 'scale-104' : ''}`}>
              <Picture page={pageOf(files, css)} />
              <span className="flex items-start gap-2.5 border-t-[1.5px] border-line px-3.5 py-2 text-sm leading-snug font-semibold"><span className="hand text-lg leading-none text-faint">{'ABCD'[i]}</span>{say}</span>
            </span>
            {drawn && say === right && <><Tick className="absolute -top-4 -right-3 size-12 text-pass" /><span className="sr-only">This is what the browser draws</span></>}
            {drawn && say === choice && say !== right && <><Cross className="absolute -top-3 -right-2 size-10 text-fail" /><span className="sr-only">Your choice</span></>}
          </label>
        ))}
      </div>
      {!drawn && (
        <button type="button" className="btn-primary mt-6 px-6 py-3 text-base" disabled={!choice} onClick={() => { setDrawn(true); onEnd(choice === right) }}>Draw it</button>
      )}
    </fieldset>
  )
}

/** A page without any rights, not even scripts. The label says what it shows. */
function Picture({ page }: { page: Files }) {
  const [room, ref] = useRoom()
  return (
    <span ref={ref} aria-hidden className="pointer-events-none block overflow-hidden bg-white scheme-light" style={{ aspectRatio: `${WIDE} / ${HIGH}` }}>
      {room && <iframe srcDoc={`<style>${page['styles.css']}</style>${page['page.html']}`} sandbox="" tabIndex={-1} title="" loading="lazy" style={fit(room, WIDE)} />}
    </span>
  )
}
