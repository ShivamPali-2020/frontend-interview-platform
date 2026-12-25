import { nextSize, SMALLEST } from './nextSize'
import type { Player } from './player'
import { load, type Lines, type Piece } from './stream'

const [FULL, PAUSE] = [10, 1000]

/** Keeps the store of the player full, one piece after the other. */
export function createLoader(player: Player) {
  const loaded: Piece[] = []
  let wish: Lines | undefined
  let isBusy = false
  let isOpen = false

  async function more(isAgain = false) {
    if (!isOpen || isBusy || player.stored() >= FULL) return
    isBusy = true
    try {
      const piece = await load(loaded.length, isAgain ? SMALLEST : (wish ?? nextSize(loaded, player.stored())))
      loaded.push(piece)
      isBusy = false
      // The player tells everybody that it has more now. So this loop begins again.
      if (isOpen) player.add(piece)
    } catch {
      await new Promise((done) => setTimeout(done, PAUSE))
      isBusy = false
      void more(true)
    }
  }

  return {
    /** Nothing means: you decide. */
    choose(lines: Lines | undefined) {
      wish = lines
    },
    start() {
      isOpen = true
      void more()
      const stop = player.subscribe(() => void more())
      return () => {
        isOpen = false
        stop()
      }
    },
  }
}
