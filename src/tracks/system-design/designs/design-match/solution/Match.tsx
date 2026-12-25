import { useEffect, useState, useSyncExternalStore } from 'react'
import { createLoader } from './createLoader'
import { Picture } from './Picture'
import { createPlayer } from './player'
import { listen, SIZES, type News } from './stream'

/** The latest score that belongs to something one has already seen. */
const scoreAt = (news: News[], second: number) => news.filter(({ at }) => at <= second).reduce((latest, one) => (one.at > latest.at ? one : latest), { at: -1, text: '' }).text

export function Match() {
  const [player] = useState(createPlayer)
  const [loader] = useState(() => createLoader(player))
  const [news, setNews] = useState<News[]>([])
  const lines = useSyncExternalStore(player.subscribe, player.lines)
  const score = useSyncExternalStore(player.subscribe, () => scoreAt(news, player.time()))

  useEffect(() => loader.start(), [loader])
  useEffect(() => listen((one) => setNews((news) => [...news, one])), [])

  return (
    <section className="space-y-3">
      <Picture player={player} />
      <div className="flex items-center justify-between gap-4">
        <p role="status" aria-label="Score" className="text-lg font-semibold">{score}</p>
        <p className="text-sm text-gray-600">{lines ? `${lines} lines` : 'One moment …'}</p>
        <label className="flex items-center gap-2 text-sm font-medium">
          Picture
          <select defaultValue="" onChange={(event) => loader.choose(SIZES.find(({ lines }) => `${lines}` === event.target.value)?.lines)} className="rounded-lg border border-gray-400 px-2 py-1.5">
            <option value="">Auto</option>
            {SIZES.map(({ lines }) => <option key={lines}>{lines}</option>)}
          </select>
        </label>
      </div>
    </section>
  )
}
