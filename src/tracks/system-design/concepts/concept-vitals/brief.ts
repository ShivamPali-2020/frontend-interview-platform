import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 3,
  roles: ['frontend'],
  setting: 'On the laptop in the office, every number is green. The people leave, and in the report of Google the page is red. Both are right.',
  difficulty: 'Refresher',
  concepts: ['Core Web Vitals', 'LCP, INP and CLS', 'percentiles'],
  plan: {
    label: 'A tap on a link leads to the first byte, then to the largest picture, which is LCP. A tap on the page leads to the next picture, which is INP. Something that comes late pushes the rest, which is CLS. The numbers of all visits go into a report.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'link', label: 'They tap a link', x: 0, y: 24, w: 160, colour: 'blue' },
      { id: 'largest', label: 'The photo is there', x: 330, y: 24, w: 190, colour: 'yellow' },
      { id: 'tap', label: 'They tap a button', x: 0, y: 154, w: 160, colour: 'blue' },
      { id: 'paint', label: 'The screen changes', x: 330, y: 154, w: 190, colour: 'yellow' },
      { id: 'late', label: 'A late banner', x: 0, y: 284, w: 160, colour: 'blue' },
      { id: 'jump', label: 'Everything jumps', x: 330, y: 284, w: 190, colour: 'pink' },
    ],
    wires: [
      ['link', 'largest', 'LCP: up to 2.5 s'],
      ['tap', 'paint', 'INP: up to 200 ms'],
      ['late', 'jump', 'CLS: up to 0.1'],
    ],
    notes: [{ text: 'the visit at place 75 of 100 counts', x: 330, y: 254 }],
  },
  questions: [
    {
      level: 'Core',
      q: 'Why does Google look at the 75th percentile, and not at the average?',
      a: 'An average mixes people who have nothing to do with each other. Many quick visits can hide a group that waits for ten seconds. And a few extreme ones can make a good page look bad.\n\nThe 75th percentile asks for something that one can imagine: three of four visits are at least this good. It is strict enough that a page for new phones does not pass, and it does not depend on the one visit from a tunnel. Phones and computers are counted apart, because otherwise the mixture would decide.',
    },
    {
      level: 'Senior',
      q: 'Lighthouse says 98, and the field data says that INP is poor. How can both be true, and what do you do?',
      a: 'Lighthouse loads the page once and does not tap on anything. So it cannot measure INP at all. It only shows how long the page was busy while it loaded. People tap during the whole visit, on phones that need several times as long.\n\nSo I need to know which tap is slow. The library `web-vitals` can say which element it was, and whether the time went into waiting, into our code or into drawing. Then I play it in the Performance panel, with the processor slowed down.\n\nUsually it is one of three things: a long script that runs at this moment, a handler that does everything before it lets the browser draw, or a list with thousands of elements. I answer the tap first and do the rest afterwards, in pieces.',
    },
    {
      level: 'Senior',
      q: 'You have repaired the LCP, and in the report of Google nothing changes. Why, and what do you tell the team?',
      a: 'The report is a window of 28 days. Yesterday’s release is one day in it, so the number moves slowly, over weeks. That is one reason to collect our own numbers from real visits, per release. There I see after some hours whether it is better.\n\nIt can also be that I repaired it for the wrong people. If most visits come from phones with a slow network, and I made the server quicker by 100 ms, nobody notices. So I look at the four parts of LCP, for the visits around place 75, and not for my own.\n\nI tell the team which number we expect, and when: our own by tomorrow, the one of Google in four weeks.',
    },
  ],
  videos: ['755UyQX1N6E', 'FdT8eVI-u90'],
  sources: [
    ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
    ['web.dev: Optimize LCP', 'https://web.dev/articles/optimize-lcp'],
    ['web.dev: Interaction to Next Paint', 'https://web.dev/articles/inp'],
    ['web.dev: Cumulative Layout Shift', 'https://web.dev/articles/cls'],
  ],
} satisfies ConceptBrief
