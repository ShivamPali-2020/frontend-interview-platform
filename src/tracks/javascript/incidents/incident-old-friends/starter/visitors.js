/** What three people have saved in their browsers, word for word. */
export const saved = {
  Mira: '{"version":2,"words":[{"text":"Haus","level":1},{"text":"Baum","level":0}]}',
  Oscar: '["Schule","Brot","Fenster","Wolke"]',
  Vera: '{"version":3,"decks":[{"name":"German","words":[{"text":"Zug","level":4,"seen":"2026-12-01"}]}]}',
}

/** The storage of one browser. It works like `localStorage`. */
export const storageOf = (name) => ({
  getItem: (_key) => saved[name] ?? null,
  setItem: (_key, text) => void (saved[name] = text),
})
