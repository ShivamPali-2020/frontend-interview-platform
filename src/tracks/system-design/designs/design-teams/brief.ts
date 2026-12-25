import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 11,
  roles: ['frontend'],
  setting: 'One team changes a price tag. For forty minutes, nobody in the whole shop can buy anything.',
  difficulty: 'Advanced',
  concepts: ['independent teams', 'small releases', 'one broken part'],
  plan: {
    label: 'Each team brings its part to the CDN alone. A small list says which version of each part is live, and for how many people. The frame of the page loads the list and then the parts, each behind a wall. All parts share one React and one design system. The server decides about rights. The error watch sees the mistakes of each team, and stops a version in the list.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'teams', label: '12 teams', x: 0, y: 24, w: 110, colour: 'pink' },
      { id: 'cdn', label: 'CDN', x: 268, y: 24, w: 90, colour: 'green' },
      { id: 'list', label: 'List of versions', x: 485, y: 24, w: 150, colour: 'yellow' },
      { id: 'frame', label: 'Frame', x: 263, y: 154, w: 100, colour: 'blue' },
      { id: 'watch', label: 'Error watch', x: 500, y: 154, w: 120, colour: 'pink' },
      { id: 'kit', label: 'Design system', x: 0, y: 284, w: 135, colour: 'yellow' },
      { id: 'parts', label: '12 parts', x: 258, y: 284, w: 110, colour: 'blue' },
      { id: 'server', label: 'Server', x: 510, y: 284, w: 100, colour: 'green' },
    ],
    wires: [
      ['teams', 'cdn', 'each alone'],
      ['cdn', 'list', 'offers 8: 5 %'],
      ['cdn', 'frame', 'list, then parts'],
      ['frame', 'watch', 'errors, by team'],
      ['watch', 'list', 'stops 8'],
      ['frame', 'parts', 'a wall around each'],
      ['parts', 'kit', 'one React'],
      ['parts', 'server', 'may you?'],
    ],
    notes: [
      { text: 'broken? the last', x: 30, y: 150 },
      { text: 'version that worked', x: 30, y: 182 },
    ],
  },
  build: {
    title: 'One of four is broken',
    minutes: 80,
    locked: ['teams.tsx'],
    story: [
      'Four teams build one page. This morning, the offers cannot find a price. The recommendations do not arrive at all. And the cart breaks as soon as it holds four things.',
      'Search works. But nobody can see it, because the page waits for everybody, and shows nothing at all.',
    ],
    problem: 'Build the frame of this page. It loads the parts of the teams, and whatever happens to one of them, the others go on.',
    screen: [
      'For each part a region with its name, for example `Offers`, in the order of the list.',
      'Until its part is there, the region says `Loading Offers…`.',
      'If nothing works, it says `Offers is not available right now`, and has a button `Try again`.',
    ],
    requirements: [
      'Take the list from `listen()`. Ask for all parts at once with `load()`, and show each one as soon as it is there.',
      'If something goes wrong with a version, load the `stable` one. If that does not work either, show the message with the button.',
      'Three things can go wrong. `missing`: `load()` throws. `late`: after `PATIENCE` milliseconds, nothing has come. `broken`: the part throws while React renders it, at once or later.',
      'Tell the team about each problem with `report()`, exactly once.',
      'What comes too late does not count any more. It does not replace anything, and it is not reported again.',
      'If `version` and `stable` are the same, do not try it a second time.',
      '`Try again` begins anew with `version`.',
    ],
    constraints: ['Only React.', 'A part must not be able to take another one with it, whatever it does while it renders.'],
    edgeCases: [
      'A part has worked for five minutes. Then it throws after a click.',
      'The clock has run out, and one moment later the part arrives.',
      'React may render a broken part twice before it gives up. How often do you report it?',
    ],
    twist: {
      story: 'At ten in the evening, the errors of version 8 go up, and somebody stops it. New visitors are fine. But thousands of people have the page open, some of them for hours, and they keep the broken version until they reload.',
      requirements: [
        '`listen()` can tell you a new list at any time. If the `version` of a part has changed, load the new one, with all the rules from above.',
        'All other parts stay as they are. They are not loaded again, and nothing that somebody has typed there gets lost.',
        'Parts can be new in the list, or gone from it, or stand in another order.',
        'If an old version is still on its way, it does not count any more. It is neither shown nor reported.',
      ],
    },
    discovery: [
      'There are three ways to fail, and each needs its own net: a `catch`, a clock and a wall.',
      'With `Promise.all`, the slowest part decides for everybody. With one component for each place, nobody even knows the others.',
      'A `key` says what is the same. A new version is a new thing, and an old one keeps its state.',
    ],
    tradeoffs: [
      'The stable version costs a second download, in the moment when things are bad already. The important parts could be loaded in advance.',
      'After a fall back, the state of the part is gone. For a cart, it has to live on the server or in the frame.',
      'The wall catches mistakes, but not greed. A part with an endless loop stops the whole page.',
    ],
    production: [
      'The list is the most important file of the shop. Keep the last one that worked, in case it is broken itself.',
      'Compare the errors of the new version with those of the old one, for the same hour. Zero errors do not exist.',
      'Keep old files on the CDN for some days. There are always people with an old tab.',
    ],
    interview: [
      'Why does React need a class for this, and what does it not catch?',
      'How do you make sure that a problem is reported only once?',
      'What happens to the state of the other parts when the list changes, and why?',
    ],
  },
  drawing: {
    task: 'Draw how the team for the offers brings version 8 to the people, without asking the other eleven teams. Show who decides which version somebody gets, and what happens if it is broken.',
    checklist: [
      { ask: 'Can a team release without the others?', words: 'alone|own|independent|deploy|each', why: 'Yes. It uploads its own files, and nobody has to build the whole shop again.' },
      { ask: 'How does the page know which version it should load?', words: 'list|manifest|registry|versions', why: 'From a small list that is read at the start. So a version can change without a new release.' },
      { ask: 'One part breaks. What do people see?', words: 'wall|boundary|worked|fallback|stable', why: 'The rest of the page. In the hole stands the last version that worked, or a short message.' },
      { ask: 'Who gets a new version first?', words: '%|percent|share|canary|first', why: 'A few of 100, and always the same ones.' },
      { ask: 'Who stops a bad version at night?', words: 'stops|watch|alarm|rollback|monitor', why: 'A machine that compares the errors of both versions. It changes one number in the list.' },
      { ask: 'Twelve teams. How many copies of React?', words: 'one react|shared|single', why: 'One. This is one of the few things on which all have to agree.' },
      { ask: 'Why does it still look like one shop?', words: 'design system|tokens|components|kit', why: 'All parts use the same components, colours and spaces.' },
      { ask: 'Who decides whether somebody may do something?', words: 'server|may you|rights|permission|auth', why: 'The server. The page only hides what is not useful.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'One small part of a React page throws an error while rendering. What happens to the page, and how do you limit the damage?',
      a: 'If nobody catches the error, React removes the whole tree, and people see an empty page. So I put error boundaries around the parts that can live without each other, for example around each widget and around each route. The boundary shows something else in this place and reports the error, together with the name of the part and its version. It only catches what is thrown while rendering, in lifecycle methods and in effects. An error in an event handler or in a timer does not remove anything, but I have to report it myself. How large each area is, is a decision about the product: a missing recommendation may simply disappear, while a broken cart needs a message and a way out.',
    },
    {
      level: 'Senior',
      q: 'When would you split a frontend into independently released parts, and when would you advise against it?',
      a: 'It is an answer to a problem of people, not of code. It pays off when many teams wait for each other: releases need a meeting, one team’s mistake stops all others, and there are clear borders between what the teams own. Then each team can release its part alone. I would advise against it for one or two teams, or if the borders are not clear, because then every feature needs changes in three parts at the same time. The price is real: a mistake between two versions shows up only in the browser, shared libraries need rules, and somebody has to look after the frame. Before that, I would try the cheaper steps: one repository with clear owners, fast tests, small releases several times a day, and switches for unfinished features. Many companies never need more.',
    },
    {
      level: 'Senior',
      q: 'Twelve teams load their parts at runtime. How do you deal with shared libraries such as React?',
      a: 'I separate the few things that must exist only once from everything else. React has to be one copy: hooks do not work with a second one in the same tree, and it would be loaded twelve times. The same is true for the router and for whatever holds the session. The frame provides these, and the parts declare which versions they accept. For everything else, each team is free, and a little duplication is cheaper than an agreement. The hard part is the next large version of React. So I plan it as a project: the parts first support both versions, then the frame changes, and then the old support is removed. A check in every build refuses a part that asks for something the frame does not have. And a budget for each part makes the duplication visible.',
    },
    {
      level: 'Senior',
      q: 'You bring a new version of a checkout to 5 % of the people. What do you look at before everybody gets it?',
      a: 'I compare the two groups in the same hours, because absolute numbers say little: there are always errors, and evenings are different from mornings. First the technical side: errors for each session, failed requests, and the vitals. Then the reason why the page exists: how many people who begin to pay also finish. A button that does nothing throws no error at all, and only this number shows it. I also make sure that it is a fair comparison. The same person always gets the same version, and 5 % have to be enough people to see a difference, or I wait longer. The limits are written down before I start, and a machine stops the version if they are crossed. Then it goes in steps, for example 5, 25 and 100. And I watch the old data, since the new version may have written something that the old one cannot read. Without that, going back is not possible.',
    },
    {
      level: 'Senior',
      q: 'A shop in English is going to be offered in 14 languages, among them Arabic and German. What does that change in the frontend?',
      a: 'Much more than the texts. All texts leave the code and get keys, as whole sentences with placeholders, because the order of words differs, and because some languages have more than two plural forms. Each page loads only its own language. Numbers, prices, dates and sorting come from `Intl`. The layout has to breathe, since German words are often much longer, and for Arabic it turns around: `dir="rtl"`, and logical properties such as `margin-inline-start` instead of left and right. Arrows turn, logos and phone numbers do not. The language belongs into the address, so that search engines and shared links work, and it is not the same as the country: somebody in Germany may want English and pay in euros. For the teams, I would add a pretend language to the tests, with longer texts and accents. It shows every text that is still in the code, long before the translators begin.',
    },
    {
      level: 'Advanced',
      q: 'The shop is one large application, five years old, and twelve teams work on it every day. How do you get from there to independent parts without stopping the work?',
      a: 'Not with a rewrite, because the old shop would keep changing under our hands. I would do it one piece at a time, and every step has to be useful alone. First I measure where the waiting comes from: perhaps slow tests or one overloaded team, and then a split would not help. If it is really the common release, I begin inside the old application. I draw borders between the areas, give each one an owner, and let a check forbid imports across a border. That costs little, and it shows which borders are wrong while they are still cheap to move. Next, I build the frame, with the list of versions, the walls, the error watch and the small first step, and I move one part that is not critical, but real, such as the help pages. The old application becomes just another part in this frame, and it serves everything that has not moved yet. From then on, teams move when they change something large anyway. I would have two numbers on a wall: how long a change needs from finished to live, and how often a release has to be taken back. If they do not get better after two or three parts, I stop. Then we have a tidy application with clear borders, and that is not a bad end either.',
    },
  ],
  call: 'the start page of a large online shop. Twelve teams work on it. Last Tuesday, the team for the offers changed a price tag, and for forty minutes nobody in the whole shop could buy anything. Since then, all twelve teams have to sign every release, and a new button takes three weeks',
  videos: ['J3mC3tCsKkA', '4_fvcf1sR_g', '03jG0jahRaI', 'VX4MY3t7z9M', 'VjWl1GqaXTw'],
} satisfies DesignBrief
