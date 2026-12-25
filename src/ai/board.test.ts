import { expect, test } from 'vitest'
import { between, describe, find, freePlace, marksOf, type Drawn } from './board'

const shape = (type: string, id: string, x: number, y: number, more = {}) => ({ type, id, x, y, width: 160, height: 70, ...more }) as unknown as Drawn
const label = (containerId: string | null, originalText: string, more = {}) => shape('text', `text-${originalText}`, 0, 0, { containerId, originalText, ...more })

const board = [
  shape('rectangle', 'k3Jd99', 100.4, 200),
  label('k3Jd99', 'Search box'),
  shape('ellipse', 'c9Xa99', 420, 200, { customData: { yours: true } }),
  label('c9Xa99', 'API'),
  shape('arrow', 'a1B299', 260, 235, { startBinding: { elementId: 'k3Jd99' }, endBinding: { elementId: 'c9Xa99' }, startArrowhead: null, endArrowhead: 'arrow', points: [[0, 0], [160, 0]] }),
  label('a1B299', 'GET /suggest'),
  shape('arrow', 'z9Z999', 10, 20, { startBinding: null, endBinding: { elementId: 'k3Jd99' }, startArrowhead: 'arrow', endArrowhead: 'arrow', points: [[0, 0], [30, 40]] }),
  shape('line', 'l1L199', 10, 20, { startBinding: null, endBinding: null, startArrowhead: null, endArrowhead: null, points: [[0, 0], [30, 40]] }),
  label(null, '10,000 users\nper "city"', { x: 100, y: 60 }),
  shape('freedraw', 'f1F199', 5, 6),
  shape('frame', 'g1G199', 0, 0, { name: 'Browser' }),
  shape('rectangle', 'gone99', 0, 0, { isDeleted: true }),
]

test('the interviewer reads the board as text', () => {
  expect(describe(board).split('\n')).toEqual([
    'k3Jd box "Search box" at 100,200 size 160x70',
    'c9Xa circle "API" at 420,200 size 160x70 (yours)',
    'a1B2 arrow k3Jd -> c9Xa "GET /suggest"',
    'z9Z9 arrow 10,20 <-> k3Jd',
    'l1L1 line 10,20 -- 40,60',
    String.raw`text text "10,000 users\nper \"city\"" at 100,60 size 160x70`,
    'f1F1 sketch at 5,6 size 160x70',
    'g1G1 frame "Browser" at 0,0 size 160x70',
  ])
})

test('a line that stops close to a thing means it', () => {
  const line = (id: string, ...points: number[][]) => shape('arrow', id, 0, 0, { startBinding: null, endBinding: null, startArrowhead: null, endArrowhead: 'arrow', points })
  const area = shape('rectangle', 'area99', 0, 0, { width: 900, height: 600 })
  const drawn = [area, board[0]!, board[2]!, line('near99', [270, 235], [400, 240]), line('away99', [400, 500], [700, 900]), line('deco99', [700, 500], [800, 500])]
  expect(describe(drawn).split('\n').slice(3)).toEqual(['near arrow k3Jd -> c9Xa', 'away arrow area -> 700,900', 'deco arrow 700,500 -> 800,500'])
})

test('and draws in the same notation', () => {
  expect(marksOf(String.raw`
box "CDN" at 640,80
- circle "Riders\n400" at 10, -20
a1B2 arrow k3Jd -> "CDN" "images"
arrow "CDN"->"API"
text "What if \"this\" fails?" at 1,2 size 160x70
point k3Jd
I hope that helps.
box CDN at 1,2`)).toEqual([
    { kind: 'box', text: 'CDN', x: 640, y: 80 },
    { kind: 'circle', text: 'Riders\n400', x: 10, y: -20 },
    { kind: 'arrow', from: 'k3Jd', to: 'CDN', text: 'images' },
    { kind: 'arrow', from: 'CDN', to: 'API', text: '' },
    { kind: 'text', text: 'What if "this" fails?', x: 1, y: 2 },
    { kind: 'point', to: 'k3Jd' },
  ])
})

test('things are found by id or text', () => {
  expect(find('k3Jd', board)?.id).toBe('k3Jd99')
  expect(find('search BOX', board)?.id).toBe('k3Jd99')
  expect(find('10,000 users\nper "city"', board)?.type).toBe('text')
  expect(find('10,000 users', board)?.type).toBe('text')
  // All of the text counts more than its beginning.
  expect(find('API', [...board, label('l1L199', 'API gateway')])?.id).toBe('c9Xa99')
  expect(find('Redis', board)).toBeUndefined()
})

test('new things do not cover old ones', () => {
  const box = { width: 160, height: 70 }
  expect(freePlace({ ...box, x: 700, y: 0 }, board)).toMatchObject({ x: 700, y: 0 })
  expect(freePlace({ ...box, x: 120, y: 210 }, board)).toMatchObject({ x: 120, y: 310 })
  // Below the first one is another one.
  expect(freePlace({ ...box, x: 120, y: 210 }, [...board, shape('rectangle', 'more99', 100, 320)])).toMatchObject({ x: 120, y: 430 })
  // Inside of a large area is on purpose.
  expect(freePlace({ ...box, x: 1020, y: 1020 }, [shape('rectangle', 'area99', 1000, 1000, { width: 600, height: 400 })])).toMatchObject({ x: 1020, y: 1020 })
})

test('arrows go from edge to edge', () => {
  const box = { width: 160, height: 70 }
  const right = between({ ...box, x: 0, y: 0 }, { ...box, x: 400, y: 0 })
  expect([right.x, right.y, ...right.end].map(Math.round)).toEqual([168, 35, 224, 0])
  const up = between({ ...box, x: 0, y: 300 }, { ...box, x: 0, y: 0 })
  expect([up.x, up.y, up.end[1]].map(Math.round)).toEqual([80, 292, -214])
})
