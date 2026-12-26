const KEY = 'words'
const NOTHING = '{"version":2,"words":[]}'

/** The words that are saved in this browser: `[{ text, level }]`. */
export const read = (storage) => JSON.parse(storage.getItem(KEY) ?? NOTHING).words

export const write = (storage, words) => storage.setItem(KEY, JSON.stringify({ version: 2, words }))
