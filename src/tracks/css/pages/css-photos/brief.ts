import type { PageBrief } from '@/kinds/pages'

export default {
  order: 6,
  title: 'The photos that push the text',
  setting: 'You want to tap on Olive. A photo loads, everything moves, and you have adopted Bruno.',
  difficulty: 'Intermediate',
  minutes: 30,
  concepts: ['aspect-ratio', 'object-fit', 'layout shift'],
  locked: ['page.html'],
  story: [
    'An animal shelter shows who is looking for a home. The photos come from volunteers: some are upright, some are wide, some are tiny, and one is from 2009.',
    'On the slow network of a village, the text comes first. Then one photo after the other pushes it down, and people tap on the wrong animal. When all photos are there, each card has another height, and the dog looks as if a truck had driven over it.',
  ],
  problem: 'The page learns the size of a photo only when the photo arrives, and then everything moves.',
  screen: [
    'Each `.animal` has a `.photo` with an `img`, a `.name`, some `.text` and a `button`.',
    'They swap the photos for some in strange sizes, and look whether anything moves. They measure each `.photo` and each `img`.',
    '`object-fit` and `object-position` of the `img`.',
  ],
  requirements: [
    'Every `.photo` is as wide as its card, in the ratio 4 to 3. The `img` fills it completely.',
    'No photo is stretched or squeezed. What does not fit is cut off.',
    'As long as a photo has not arrived, its place is already there, in the grey of the `.photo`. Nothing moves when it comes.',
    'In upright photos (`.upright`), the head is always visible: they keep their upper edge.',
  ],
  constraints: ['Only the CSS can be changed.', 'You do not know the sizes of the photos. Tomorrow somebody sends one in 8000 by 300.'],
  edgeCases: ['Which height does an `img` have before its first byte arrives?', 'What does `height: 100%` need so that it means something?'],
  twist: {
    story: 'On a computer, the shelter wants the photo next to the text. The first try has made every card as high as its photo, 900 pixels for the horse, with one line of text in it.',
    requirements: [
      'In windows from 600 pixels, the `.photo` is on the left, 160 pixels wide, and as high as its card. The text is on the right.',
      'The card is only as high as its text needs. A photo never makes it higher, whatever its size is.',
      'In narrower windows, nothing changes.',
    ],
  },
  discovery: [
    '`aspect-ratio: 4 / 3` on the `.photo` gives it a height before anything has loaded, because its width is known.',
    'Inside, the `img` gets `width: 100%`, `height: 100%` and `object-fit: cover`. It fills the box and cuts off what is too much, and it stays in proportion.',
    '`object-position: top` keeps the upper edge. Without it, `cover` cuts off the same amount at both ends.',
    'Next to the text, the `img` must not have a say in the height. If it is `position: absolute` in the `.photo`, it does not count for the size of its parent any more, and simply fills what is there.',
  ],
  tradeoffs: [
    '`contain` instead of `cover` shows everything and leaves strips. That is right for products and wrong for faces.',
    '`width` and `height` as attributes of the `img` also reserve the place, in the real ratio of each photo. For photos of different shapes in a text, that is the better way.',
    '`contain: size` on the `img` also takes away its say. It is shorter, but fewer people know it.',
  ],
  production: [
    'Google measures these jumps as Cumulative Layout Shift. A good value is at most 0.1.',
    'Reserve places for everything that comes late: ads, maps, embedded videos, and the message about cookies.',
    'Send photos in the right size, with `srcset` and `sizes`. `object-fit` cuts off what nobody sees, but everybody has downloaded it.',
  ],
  interview: [
    'What is the difference between `object-fit: cover` and `background-size: cover`, and when do you use which?',
    'How would you load only the photos that somebody sees, and which one should not wait?',
    'How do you find out which element causes a layout shift on the live site?',
  ],
} satisfies PageBrief
