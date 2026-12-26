import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 1,
  roles: ['frontend'],
  setting: 'The whole article has reached the phone, and the screen is still white. Three seconds later, everything appears at once.',
  difficulty: 'Refresher',
  concepts: ['critical rendering path', 'defer and async', 'layout and paint'],
  plan: {
    label: 'The browser turns HTML into elements and CSS into rules. Both lead to the layout, then to paint, and at the end the layers are put together. JavaScript can change the elements and the rules.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'html', label: 'HTML', x: 0, y: 24, w: 110, colour: 'blue' },
      { id: 'css', label: 'CSS', x: 0, y: 154, w: 110, colour: 'pink' },
      { id: 'js', label: 'JavaScript', x: 0, y: 284, w: 130, colour: 'yellow' },
      { id: 'dom', label: 'Elements', x: 226, y: 24, w: 120, colour: 'blue' },
      { id: 'rules', label: 'Rules', x: 226, y: 154, w: 120, colour: 'pink' },
      { id: 'layout', label: 'Layout', x: 480, y: 24, w: 130 },
      { id: 'paint', label: 'Paint', x: 480, y: 154, w: 130 },
      { id: 'composite', label: 'Composite', x: 480, y: 284, w: 130, colour: 'green' },
    ],
    wires: [
      ['html', 'dom', 'read'],
      ['css', 'rules', 'read'],
      ['dom', 'layout', 'what'],
      ['rules', 'layout', 'how'],
      ['layout', 'paint', 'where'],
      ['paint', 'composite', 'layers'],
      ['js', 'rules', 'changes'],
    ],
    notes: [{ text: 'transform, opacity: only here', x: 176, y: 334 }],
  },
  questions: [
    {
      level: 'Core',
      q: 'What is the difference between `defer` and `async`, and when is `async` a mistake?',
      a: 'Both load the script next to the reading, so neither of them stops it while the file is on its way. With `defer`, the scripts run after the whole page has been read, in the order in which they stand there. With `async`, each one runs as soon as it has arrived.\n\nSo `async` is a mistake for everything that needs something else: an element further down, or another script. Then it is a race. It works on the slow line on which the page wins, and fails on the fast one. I use it for scripts that need nobody, such as statistics.',
    },
    {
      level: 'Senior',
      q: 'A page has fast HTML and a white screen for two seconds. How do you find out why?',
      a: 'I open the waterfall on a slow profile and look at what has to be finished before the first picture. All style sheets in the head are suspects, and every script without `defer` or `async`.\n\nThen I ask for each: does the top of the page need it? A style sheet for printing gets `media="print"`. A widget loads later. A script of our own gets `defer`. If the CSS itself is large, I put the few rules for the top into the HTML.\n\nI also look for chains: a style sheet that imports another one, or a script that loads the CSS. The preload scanner cannot see those files, so each of them adds a trip. In the end I measure again, on the same slow profile.',
    },
    {
      level: 'Advanced',
      q: 'An animation is smooth on your laptop and jumps on a phone. The page loads data at the same time. What do you do?',
      a: 'First I look at which property moves. If it is `left`, `top` or `height`, every step needs layout and paint, on the same thread as my JavaScript. When the data arrives and is rendered, both want the thread, and the animation waits.\n\nWith `transform` and `opacity`, the browser can move a finished layer without this thread. Then the animation goes on, even while my code is busy.\n\nBut the long task is still there, and taps have to wait for it. So I also cut the work into pieces or draw fewer rows. And I look for code that reads sizes between two changes, because this forces a layout in the middle of the script. To find out, I record it in the Performance panel with the processor slowed down.',
    },
  ],
  videos: ['CXqBvLOEWR4', 'LccUsco04Ec'],
  sources: [
    ['MDN: the script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script'],
    ['web.dev: render-blocking CSS', 'https://web.dev/articles/critical-rendering-path/render-blocking-css'],
    ['web.dev: the preload scanner', 'https://web.dev/articles/preload-scanner'],
    ['web.dev: rendering performance', 'https://web.dev/articles/rendering-performance'],
  ],
} satisfies ConceptBrief
