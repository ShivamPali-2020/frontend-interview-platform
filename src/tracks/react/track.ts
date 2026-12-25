import type { Track } from '@/lib/registry'

export default {
  title: 'React',
  order: 4,
  roles: ['frontend'],
  colour: 'blue',
  promise: 'From the first component to the architecture of a whole company, told as the story of one product.',
  doodle: ['M100 8v20', 'M82 28h36a6 6 0 0 1 6 6v14a6 6 0 0 1 -6 6h-36a6 6 0 0 1 -6 -6v-14a6 6 0 0 1 6 -6z', 'M100 54v14M36 84V68H164V84', 'M20 82h32a6 6 0 0 1 6 6v12a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6v-12a6 6 0 0 1 6 -6z', 'M84 82h32a6 6 0 0 1 6 6v12a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6v-12a6 6 0 0 1 6 -6z', 'M148 82h32a6 6 0 0 1 6 6v12a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6v-12a6 6 0 0 1 6 -6z'],
  parts: [
    { title: 'Thinking in React', stage: 'Two people, one file, forty lunches a day.' },
    { title: 'State that scales', stage: 'Five people. A cart, a checkout and the first angry customer.' },
    { title: 'The life of a component', stage: 'Eight people. Live kitchens, slow networks, riders on the road.' },
    { title: 'Speed and safety', stage: 'Fourteen people. Two thousand dishes, old phones and one very public crash.' },
    { title: 'Patterns and architecture', stage: 'Forty people, twelve of them frontend developers, in one repository.' },
    { title: 'Data and the server', stage: 'Nine thousand lunches a day, and every screen wants to know the same things.' },
    { title: 'The wider toolbox', stage: 'Three cities, many pages, and libraries that the whole industry uses.' },
  ],
  resources: [{ tab: 'learn', title: 'The official React docs', about: 'All pages in reading order, next to the chapters that tell the same story.', to: '/docs' }],
} satisfies Track
