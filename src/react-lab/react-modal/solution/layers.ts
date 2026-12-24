type Layer = { close: () => void }

// Shared by all dialogs, because the page behind them exists only once.
const layers: Layer[] = []
let restorePage = () => {}

function lockPage() {
  const root = document.getElementById('root')
  const { overflow } = document.body.style
  document.body.style.overflow = 'hidden'
  if (root) root.inert = true
  return () => {
    document.body.style.overflow = overflow
    if (root) root.inert = false
  }
}

export function openLayer(): Layer {
  if (!layers.length) restorePage = lockPage()
  const layer: Layer = {
    close() {
      layers.splice(layers.indexOf(layer), 1)
      if (!layers.length) restorePage()
    },
  }
  layers.push(layer)
  return layer
}

export const isOnTop = (layer: Layer) => layers.at(-1) === layer
