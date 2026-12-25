import type { SeriesBrief } from '@/kinds/videos'

/** The public playlist, read on 2026-12-25, in the original order. The titles are the original ones without what all of them repeat. Only the names of the sections are ours. */
const playlist = 'https://www.youtube.com/playlist?list=PLhzIaPMgkbxBk9-drEC0MBPqEOXpVlwY4'

export default {
  title: 'Complete CSS',
  author: 'Anuj Bhaiya (Coding Shuttle)',
  order: 1,
  setting: 'From the first selector to keyframes, with four small websites on the way.',
  seasons: [
    {
      title: 'A rule finds its element',
      playlist,
      videos: [
        { ep: 1, id: 'PVBqZRAOZL8', title: 'Introduction To CSS | Inline, External And Internal CSS', length: '15:18', language: 'Hindi' },
        { ep: 2, id: '0e8L7yLYXJ4', title: 'Selectors in CSS | Id, Class, Universal, Grouping', length: '22:40', language: 'Hindi' },
        { ep: 3, id: 'ZT9zKm0_vDU', title: 'Colors in CSS', length: '12:40', language: 'Hindi' },
      ],
    },
    {
      title: 'Boxes, units and text',
      playlist,
      videos: [
        { ep: 4, id: 'Fwfg0UyMOJE', title: 'Units in CSS | px, vw, vh, %, em, rem', length: '18:45', language: 'Hindi' },
        { ep: 5, id: 'QyrYEyMNYBk', title: 'CSS Box Model | div, box-sizing, margin, padding', length: '12:21', language: 'Hindi' },
        { ep: 6, id: 'hUydgrCN0WQ', title: 'Text & Font Properties in CSS | Typography', length: '21:15', language: 'Hindi' },
        { ep: 7, id: 'Bf1Vq3pGNao', title: 'CSS Display Property | inline and block elements', length: '17:04', language: 'Hindi' },
      ],
    },
    {
      title: 'Out of the flow',
      playlist,
      videos: [
        { ep: 8, id: 'jo3RB0oBhXI', title: 'CSS Position Property', length: '16:40', language: 'Hindi' },
        { ep: 9, id: 'FQfNAOwzp5Y', title: 'CSS Float & Clear | CSS Overflow', length: '26:20', language: 'Hindi' },
        { ep: 10, id: 'LipuoIQhko4', title: 'Make a Glassmorphic SignUp Page using Basic CSS | Mini Project', length: '24:56', language: 'Hindi' },
      ],
    },
    {
      title: 'Flexbox and grid',
      playlist,
      videos: [
        { ep: 11, id: 'oJXmXzfjrBY', title: 'Flexbox in CSS in One Video', length: '31:56', language: 'Hindi' },
        { ep: 12, id: 'izqV9kZPOMY', title: 'Build This Complete Modern Website Using Only HTML And CSS in One Video', length: '1:22:12', language: 'Hindi' },
        { ep: 13, id: 'ii_Ykb2DqZc', title: 'CSS Grid Layout In One Video', length: '32:42', language: 'Hindi' },
        { ep: 14, id: 'xh2jRdbw1Ng', title: 'Build this Portfolio-Gallery using CSS Grid', length: '19:30', language: 'Hindi' },
      ],
    },
    {
      title: 'Every screen',
      playlist,
      videos: [
        { ep: 15, id: 'XG02yn-OAWM', title: 'Responsive Website Design with CSS Media Queries', length: '16:43', language: 'Hindi' },
        { ep: 16, id: 'cfDV6iGXPMY', title: 'CSS Variables | Toggle to the Dark Mode using CSS Variables', length: '16:19', language: 'Hindi' },
        { ep: 17, id: 'dCz9OdZWtIQ', title: 'Completely Responsive Website using HTML + CSS Only in One Video', length: '42:54', language: 'Hindi' },
      ],
    },
    {
      title: 'Details and motion',
      playlist,
      videos: [
        { ep: 18, id: 'x0prF61CpHY', title: 'Pseudo Classes CSS, Pseudo Elements, ::before and ::after in CSS', length: '21:58', language: 'Hindi' },
        { ep: 19, id: '7ORyue-OSpY', title: 'CSS Transforms | Scale, Translate, Skew and Rotate', length: '14:03', language: 'Hindi' },
        { ep: 20, id: '8ydac49C1Pc', title: 'CSS Animations using Transitions', length: '15:03', language: 'Hindi' },
        { ep: 21, id: 'cXwZEZ-eseI', title: 'CSS Complex Animations using Keyframes', length: '20:54', language: 'Hindi' },
      ],
    },
  ],
} satisfies SeriesBrief
