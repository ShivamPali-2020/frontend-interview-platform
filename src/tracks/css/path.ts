import type { Station } from '@/lib/path'

/** The videos teach one idea, and then there is a page where exactly that has gone wrong. */
export default [
  { title: 'A rule finds its element', steps: ['complete-css/1-3'] },
  { title: 'Boxes, units and text', steps: ['complete-css/4-7', 'css-footer'] },
  { title: 'Out of the flow', steps: ['complete-css/8-10', 'css-menu'] },
  { title: 'Flexbox', steps: ['complete-css/11-12', 'css-price'] },
  { title: 'Grid', steps: ['complete-css/13-14', 'css-sticky', 'css-photos'] },
  { title: 'Every screen', steps: ['complete-css/15-17', 'css-wobble'] },
  { title: 'Details and motion', steps: ['complete-css/18-21'] },
  { title: 'The hard ones', steps: ['css-cards', 'css-widget'] },
] satisfies Station[]
