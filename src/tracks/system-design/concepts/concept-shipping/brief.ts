import type { ConceptBrief } from '@/kinds/concepts'

export default {
  order: 12,
  roles: ['frontend'],
  setting: 'On a Friday at four, a small change goes into the checkout. All tests are green. At a quarter to five, somebody reads the first message.',
  difficulty: 'Intermediate',
  concepts: ['canary releases', 'feature flags', 'rollback'],
  plan: {
    label: 'A new version first goes to a few people, and the rest keeps the last one. An alarm compares both. If something is wrong, a switch turns it off.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'release', label: 'New version', x: 0, y: 124, w: 136, colour: 'green' },
      { id: 'few', label: '5 of 100', x: 268, y: 24, w: 116, colour: 'green' },
      { id: 'rest', label: 'The others', x: 268, y: 224, w: 124, colour: 'yellow' },
      { id: 'alarm', label: 'Compare', x: 520, y: 124, w: 120, colour: 'pink' },
    ],
    wires: [
      ['release', 'few', 'first'],
      ['release', 'rest', 'later'],
      ['few', 'alarm', 'errors'],
      ['rest', 'alarm', 'errors'],
    ],
    notes: [
      { text: 'worse than the last one? switch it off', x: 330, y: 326 },
      { text: 'always the same people', x: 400, y: 36 },
      { text: 'old files stay for some days', x: 0, y: 250 },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'What is the difference between going back to the last version and turning off a feature flag?',
      a: 'Going back replaces the whole version. So everything else that was in this release goes, too, also the good things. It takes some minutes, and pages that are already open keep the new code until they load again.\n\nA flag turns off one thing. The rest stays, and it works within seconds, also in open pages, if they ask for the flag again. But I had to plan it before: the new code and the old code are both there.\n\nI want both. Flags are for changes that I am afraid of. The way back is for everything that I was not afraid of, and should have been.',
    },
    {
      level: 'Senior',
      q: 'After a release, errors go up a little. The team is not sure whether it is serious. What do you do?',
      a: 'First I stop the rollout, or turn it off if payments are affected. Looking for the reason can wait, and people who cannot pay cannot.\n\nThen I compare fairly: the same time, the same countries and browsers, the new version against the last one. Often the errors come from one browser, or from an extension, and had only been hidden before. Sometimes the new version only reports what the old one kept quiet about.\n\nI also look at what people do, and not only at errors: do they still reach the end of the checkout?\n\nAnd afterwards we write down a limit for the next time, for example: twice as many errors as before for five minutes, and it goes back by itself. The discussion in the middle of it is the real mistake.',
    },
    {
      level: 'Advanced',
      q: 'The backend wants to rename a field that your app reads. Some people keep your app open for days. How do you ship that without an outage?',
      a: 'In steps that all work with each other. First the server sends both names. Nothing breaks, because old pages do not care about a field that they do not know.\n\nThen the app reads the new name, and the old one if the new one is missing. This version goes out, and we count how many pages still use an old version. That is the number that decides, not the calendar.\n\nIf some of them stay for days, I ask them kindly: “There is a new version”, with a button, and at a moment when nobody is typing. For something serious, the server can refuse versions that are too old, and the page says why.\n\nOnly when hardly anybody is left does the server stop sending the old name. It takes longer than changing both at once. But the front and the back never go online in the same second, so both at once does not really exist.',
    },
  ],
  videos: ['4_fvcf1sR_g'],
  sources: [
    ['Google SRE: Canarying releases', 'https://sre.google/workbook/canarying-releases/'],
    ['Vite: Building for production', 'https://vite.dev/guide/build'],
  ],
} satisfies ConceptBrief
