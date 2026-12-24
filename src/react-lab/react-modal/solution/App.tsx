import { useState } from 'react'
import { Modal } from './Modal'

const button = 'rounded-lg border border-gray-400 px-3 py-2'

export default function App() {
  const [dialog, setDialog] = useState<'closed' | 'confirm' | 'about'>('closed')
  const [deleted, setDeleted] = useState(false)

  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-semibold">Website redesign</h1>
      <button className={`${button} border-red-700 text-red-700`} onClick={() => setDialog('confirm')}>Delete project</button>
      <p role="status" className="mt-4">{deleted && 'Project deleted'}</p>

      {dialog !== 'closed' && (
        <Modal title="Delete project?" onClose={() => setDialog('closed')}>
          <p className="my-4">All files and comments will be removed.</p>
          <div className="flex gap-2">
            <button className={button} onClick={() => setDialog('about')}>Learn more</button>
            <button data-autofocus className={button} onClick={() => setDialog('closed')}>Cancel</button>
            <button
              className="rounded-lg bg-red-700 px-3 py-2 text-white"
              onClick={() => {
                setDeleted(true)
                setDialog('closed')
              }}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'about' && (
        <Modal title="About deletion" onClose={() => setDialog('confirm')}>
          <p className="my-4">Backups are kept for 30 days and then erased.</p>
          <button className={button} onClick={() => setDialog('confirm')}>Close</button>
        </Modal>
      )}
    </main>
  )
}
