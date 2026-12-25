import { useEffect, useState, useSyncExternalStore } from 'react'
import { Picture } from './Picture'
import { createPlayer } from './player'
import { listen, load } from './stream'

export function Match() {
  const [player] = useState(createPlayer)
  const lines = useSyncExternalStore(player.subscribe, player.lines)
  const [score, setScore] = useState('')

  useEffect(() => listen((news) => setScore(news.text)), [])

  useEffect(() => {
    let number = 0
    let isLoading = false
    async function more() {
      if (isLoading || player.stored() > 1) return
      isLoading = true
      // TODO: always the sharpest picture, whatever the line can carry. And as soon as a piece gets lost, the match is over.
      const piece = await load(number, 1080)
      number++
      isLoading = false
      player.add(piece)
    }
    void more()
    return player.subscribe(more)
  }, [player])

  return (
    <section className="space-y-3">
      <Picture player={player} />
      <div className="flex items-center justify-between gap-4">
        <p role="status" aria-label="Score" className="text-lg font-semibold">{score}</p>
        <p className="text-sm text-gray-600">{lines ? `${lines} lines` : 'One moment …'}</p>
      </div>
    </section>
  )
}
