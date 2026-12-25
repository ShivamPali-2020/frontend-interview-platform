import { useEffect, useRef } from 'react'
import type { Player } from './player'
import { ballAt } from './stream'

const WIDTHS = { 360: 56, 540: 104, 720: 220, 1080: 640 }

/** Draws what the player shows at this moment, and below it a bar with the seconds that are ready. */
export function Picture({ player }: { player: Player }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const pen = canvas.current?.getContext('2d')
    if (!pen) return
    let frame = requestAnimationFrame(function draw() {
      paint(pen, player)
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [player])
  return <canvas ref={canvas} role="img" aria-label="The match" className="block aspect-video w-full rounded-xl" style={{ imageRendering: 'pixelated' }} />
}

/** The world is 160 wide and 90 high, whatever the size of the picture. */
function paint(pen: CanvasRenderingContext2D, player: Player) {
  const { canvas } = pen
  const width = WIDTHS[player.lines() ?? 360]
  if (canvas.width !== width) [canvas.width, canvas.height] = [width, (width * 9) / 16]
  pen.setTransform(width / 160, 0, 0, width / 160, 0, 0)
  const box = (colour: string, x: number, y: number, w: number, h: number) => {
    pen.fillStyle = colour
    pen.fillRect(x, y, w, h)
  }
  const dot = (colour: string, x: number, y: number, r: number) => {
    pen.fillStyle = colour
    pen.beginPath()
    pen.arc(x, y, r, 0, 7)
    pen.fill()
  }
  const time = player.time()
  const { ball, since, runs } = ballAt(time)
  const isHit = ball >= 0 && since > 0.8 && since < 5 && runs >= 4

  box('#8ecae6', 0, 0, 160, 22)
  for (let i = 0; i < 60; i++) dot(['#ffb703', '#fb8500', '#e63946', '#f1faee'][i % 4]!, (i * 5.4) % 162, 8 + Math.floor(i / 30) * 8 - (isHit ? Math.abs(Math.sin(time * 6 + i)) * 4 : 0), 2.6)
  box('#52b788', 0, 21, 160, 69)
  box('#e9d8a6', 68, 21, 24, 69)
  // The one who throws, the one who hits, and the three stumps.
  const step = Math.sin(time * 9) * (since > 9.5 ? 1.5 : 0)
  dot('#1d3557', 82, 20 + step, 2.2)
  box('#1d3557', 80, 22 + step, 4, 9)
  dot('#1d3557', 70, 50, 3.4)
  box('#1d3557', 67, 53, 6, 15)
  box('#7f5539', isHit ? 60 : 74, 56, isHit ? 9 : 2.4, isHit ? 2.4 : 13)
  for (const x of [78, 81, 84]) box('#1d3557', x, 60, 1.2, 14)
  if (ball >= 0 && since < 0.8) dot('#d00000', 82 - since * 9, 26 + since * 45, 1.6 + since)
  else if (ball >= 0 && since < 3) dot('#d00000', 75 + (since - 0.8) * (runs ? 34 : 4), 62 - (since - 0.8) * (runs === 6 ? 28 : runs ? 9 : -4), 2.6)
  if (isHit) {
    pen.fillStyle = '#ffffff'
    pen.font = 'bold 19px sans-serif'
    pen.fillText(runs === 6 ? 'SIX!' : 'FOUR!', 95, 58)
  }
  const stored = player.stored()
  if (stored <= 0) {
    box('rgb(0 0 0 / 0.55)', 0, 0, 160, 90)
    for (const i of [0, 1, 2]) dot('#ffffff', 72 + i * 8, 45, 1.6 + Math.sin(performance.now() / 180 - i) * 0.9)
  }
  box('rgb(0 0 0 / 0.4)', 0, 87, 160, 3)
  box('#ffffff', 0, 87, stored * 12, 3)
}
