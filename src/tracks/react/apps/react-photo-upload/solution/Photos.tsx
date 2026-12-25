import { sendReport } from './api'
import { usePhotos } from './usePhotos'

const TEXT = { waiting: 'Waiting', uploading: 'Uploading', done: 'Done', failed: 'Failed' }
const button = 'rounded border border-gray-400 px-2 text-sm'

export function Photos() {
  const { photos, refused, add, remove, retry, moveUp } = usePhotos()
  const ready = photos.length > 0 && photos.every(({ status }) => status === 'done')

  return (
    <section
      aria-label="Drop photos here"
      className="rounded-xl border-2 border-dashed border-gray-300 p-4"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        add(event.dataTransfer.files)
      }}
    >
      <label className="inline-block cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-white">
        Add photos
        <input
          type="file"
          multiple
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            add([...(event.target.files ?? [])])
            // Otherwise, the same file again would be no change.
            event.target.value = ''
          }}
        />
      </label>
      {refused.map((problem) => <p key={problem} role="alert" className="mt-2 text-red-700">{problem}</p>)}
      <ul className="mt-4 space-y-2">
        {photos.map((photo, index) => {
          const { key, file: { name }, url, status, share } = photo
          return (
            <li key={key} className="flex items-center gap-3 rounded-lg border border-gray-300 p-2">
              <img src={url} alt={name} className="h-12 w-16 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate">{name}</p>
                <p className="text-sm text-gray-600">{TEXT[status]}</p>
                {status === 'uploading' && (
                  <div role="progressbar" aria-label={name} aria-valuenow={Math.round(share * 100)} className="mt-1 h-1.5 rounded-full bg-gray-200">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${share * 100}%` }} />
                  </div>
                )}
              </div>
              {status === 'failed' && <button className={button} aria-label={`Try ${name} again`} onClick={() => retry(photo)}>Again</button>}
              {index > 0 && <button className={button} aria-label={`Move ${name} up`} onClick={() => moveUp(index)}>↑</button>}
              <button className={button} aria-label={`Remove ${name}`} onClick={() => remove(photo)}>×</button>
            </li>
          )
        })}
      </ul>
      <button className="mt-4 rounded-lg border border-gray-900 px-4 py-2 disabled:opacity-40" disabled={!ready} onClick={() => void sendReport(photos.map(({ id }) => id!))}>
        Send report
      </button>
    </section>
  )
}
