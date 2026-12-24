import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import { addEpisodes, deleteEpisode, getEpisodes, updateEpisode, type Episode } from '../db'

const CONFIDENCE = ['Not rated', 'Shaky', 'Okay', 'Solid']

export function Episodes() {
  const episodes = useLiveQuery(getEpisodes)
  const [text, setText] = useState('')
  const [reviseOnly, setReviseOnly] = useState(false)
  const [message, setMessage] = useState('')
  if (!episodes) return null

  async function add(event: FormEvent) {
    event.preventDefault()
    const rejected = await addEpisodes(text)
    setText(rejected.join('\n'))
    setMessage(rejected.length ? 'The lines left above are duplicates or are missing a title or link.' : 'Added.')
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-medium tracking-tight">Namaste JavaScript</h1>
      <p className="mt-2 text-muted">
        {episodes.length
          ? `${episodes.filter((e) => e.done).length} of ${episodes.length} watched`
          : 'No episodes yet. Paste the ones you want to track.'}
      </p>

      <form onSubmit={add} className="mt-6">
        <label htmlFor="episodes" className="text-sm text-muted">One per line: title | link</label>
        <textarea id="episodes" rows={3} className="field mt-2 w-full font-mono" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="mt-2 flex items-center gap-3 text-sm">
          <button className="btn-primary" disabled={!text.trim()}>Add episodes</button>
          <span role="status" className="text-muted">{message}</span>
          <label className="ml-auto flex items-center gap-2 text-muted">
            <input type="checkbox" className="accent-accent" checked={reviseOnly} onChange={(e) => setReviseOnly(e.target.checked)} />
            Only show revision
          </label>
        </div>
      </form>

      <ul className="mt-8 border-t border-line">
        {episodes.filter((e) => !reviseOnly || e.revise).map((e) => <Row key={e.id} episode={e} />)}
      </ul>
    </div>
  )
}

function Row({ episode: e }: { episode: Episode }) {
  const [notes, setNotes] = useState(e.notes)
  return (
    <li className="border-b border-line py-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <input type="checkbox" aria-label={`Watched ${e.title}`} className="accent-accent" checked={e.done} onChange={(ev) => updateEpisode(e.id, { done: ev.target.checked })} />
        <a href={e.url} target="_blank" rel="noreferrer" className="mr-auto text-base font-medium hover:text-accent">{e.title}</a>
        <label className="flex items-center gap-2 text-muted">
          <input type="checkbox" className="accent-accent" checked={e.revise} onChange={(ev) => updateEpisode(e.id, { revise: ev.target.checked })} />
          Revise
        </label>
        <select aria-label="Confidence" className="field py-1" value={e.confidence} onChange={(ev) => updateEpisode(e.id, { confidence: Number(ev.target.value) as Episode['confidence'] })}>
          {CONFIDENCE.map((label, value) => <option key={label} value={value}>{label}</option>)}
        </select>
        <button className="text-faint hover:text-fail" onClick={() => confirm(`Delete "${e.title}" and its notes?`) && deleteEpisode(e.id)}>Delete</button>
      </div>
      <textarea
        aria-label={`Notes for ${e.title}`}
        placeholder="What did you learn? What would an interviewer ask?"
        rows={2}
        className="field mt-3 w-full"
        value={notes}
        onChange={(ev) => {
          setNotes(ev.target.value)
          void updateEpisode(e.id, { notes: ev.target.value })
        }}
      />
    </li>
  )
}
