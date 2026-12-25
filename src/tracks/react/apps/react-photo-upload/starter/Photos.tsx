import { useState } from 'react'

export function Photos() {
  const [photos, setPhotos] = useState<File[]>([])

  // TODO: check the files, and send them with upload() from ./api
  return (
    <section>
      <label className="inline-block cursor-pointer rounded-lg bg-gray-900 px-4 py-2 text-white">
        Add photos
        <input type="file" multiple className="sr-only" onChange={(event) => setPhotos([...(event.target.files ?? [])])} />
      </label>
      <ul className="mt-4 space-y-2">
        {photos.map((photo) => <li key={photo.name} className="rounded-lg border border-gray-300 p-3">{photo.name}</li>)}
      </ul>
    </section>
  )
}
