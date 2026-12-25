import type { Track } from '@/lib/registry'

export default {
  title: 'Testing',
  order: 8,
  roles: ['testing'],
  colour: 'blue',
  promise: 'Find what breaks before a customer does, and know when you have looked enough.',
  doodle: ['M68 18H132a6 6 0 0 1 6 6V100H62V24a6 6 0 0 1 6 -6z', 'M86 12h28v13h-28z', 'M74 47l6 6l11 -13', 'M101 48h26', 'M74 77l6 6l11 -13', 'M101 78h26'],
  soon: [
    'Lessons, from the life cycle of a test to tests that fail only sometimes',
    'Case hunts: you test a running form by hand, and see which cases you have missed',
    'A mock interview about test design',
  ],
  resources: [
    { tab: 'learn', title: 'Learn testing', about: 'A whole course from web.dev: what to test, how, and when it is enough.', to: 'https://web.dev/learn/testing' },
    { tab: 'learn', title: 'The practical test pyramid', about: 'How many tests of which size, with examples. Many interviewers have read it.', to: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
    { tab: 'learn', title: 'Guiding principles', about: 'Why a test should use a page the way a person does.', to: 'https://testing-library.com/docs/guiding-principles/' },
    { tab: 'learn', title: 'Easy checks for accessibility', about: 'What you can find on any page in ten minutes, from the W3C.', to: 'https://www.w3.org/WAI/test-evaluate/easy-checks/' },
  ],
} satisfies Track
