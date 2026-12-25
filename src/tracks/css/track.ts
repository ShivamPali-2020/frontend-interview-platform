import type { Track } from '@/lib/registry'

export default {
  title: 'CSS',
  order: 3,
  roles: ['frontend'],
  colour: 'orange',
  promise: 'Layouts that survive a long word, a small phone and a big idea.',
  doodle: ['M18 12H182V98H18z', 'M48 32H152V78H48z', 'M78 48H122V62H78z'],
  resources: [
    { tab: 'learn', title: 'Learn CSS', about: 'A whole course from web.dev, from the box model to animations.', to: 'https://web.dev/learn/css' },
    { tab: 'learn', title: 'The cascade', about: 'Which rule wins, and why it is rarely the one you expect.', to: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction' },
    { tab: 'learn', title: 'Flexbox', about: 'One line of things that share their room.', to: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts' },
    { tab: 'learn', title: 'Grid', about: 'Rows and columns at the same time.', to: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts' },
    { tab: 'learn', title: 'Container queries', about: 'A part that follows its own width, not the width of the window.', to: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries' },
    { tab: 'learn', title: 'Stacking contexts', about: 'Why z-index: 9999 sometimes does nothing.', to: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context' },
  ],
} satisfies Track
