const KEY = 'words'
const VERSION = 2

/**
 * The words that are saved in this browser: `[{ text, level }]`. A browser can still have any form that we have ever saved.
 * Without a result, a newer version was here, and nobody may write.
 */
export function read(storage) {
  const saved = parse(storage.getItem(KEY))
  if (saved?.version > VERSION) return undefined
  // Until release 39, it was only a list of texts.
  if (Array.isArray(saved)) return saved.map((text) => ({ text, level: 0 }))
  return Array.isArray(saved?.words) ? saved.words : []
}

export const write = (storage, words) => storage.setItem(KEY, JSON.stringify({ version: VERSION, words }))

function parse(text) {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
