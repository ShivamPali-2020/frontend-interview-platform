import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 4,
  roles: ['frontend'],
  setting: 'People scroll through photos of birds for twenty minutes. The phone gets warm, and the same kingfisher comes back again and again.',
  difficulty: 'Intermediate',
  concepts: ['cursors', 'virtual lists', 'instant likes'],
  plan: {
    label: 'The window shows a few posts from the post store. The feed client fills the store and asks the feed service with a cursor. Photos come from a CDN. A news line tells the client that there are new posts.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'window', label: 'Window', x: 0, y: 24, w: 130, colour: 'blue' },
      { id: 'store', label: 'Post store', x: 0, y: 154, w: 130, colour: 'yellow' },
      { id: 'client', label: 'Feed client', x: 246, y: 154, w: 130 },
      { id: 'photos', label: 'Photo CDN', x: 246, y: 24, w: 130 },
      { id: 'service', label: 'Feed service', x: 500, y: 154, w: 140, colour: 'pink' },
      { id: 'posts', label: 'Posts', x: 510, y: 284, w: 120, colour: 'green' },
      { id: 'news', label: 'News line', x: 246, y: 284, w: 130 },
    ],
    wires: [
      ['window', 'store', '10 of 1,200'],
      ['client', 'store', 'each post once'],
      ['window', 'photos', 'fitting size'],
      ['client', 'service', '?after=p_8841'],
      ['service', 'posts', 'next 10'],
      ['news', 'client', '3 new posts'],
    ],
    notes: [
      { text: 'asks before the end', x: 440, y: 128 },
      { text: 'a heart changes at once', x: 10, y: 272 },
    ],
  },
  build: {
    title: 'The heart that went out',
    minutes: 55,
    locked: ['api.ts'],
    story: [
      'The feed of the bird watchers has a new server. It gives out posts with a cursor. But the page still treats every answer as a new piece of paper that it glues to the end.',
      'So a kingfisher can still stand there twice, with 12 likes at the top and 15 further down. And somebody who gives a heart while the next birds are loading sees how it goes out again, a moment later.',
    ],
    problem: 'Keep every post once, let hearts answer at once, and do not let old answers undo them.',
    screen: [
      'An element with `role="feed"` and the name `Birds`. In it, one `<article>` for each post, with the bird as a heading.',
      'In each article: the likes, such as `12 likes`, and a button `Like` with `aria-pressed`.',
      'Below the feed: a button `Show more`. While it loads, it is disabled. At the end of the list, it is gone, and there stands `You have seen everything`.',
      'If birds cannot be loaded: `role="alert"` with `Could not load more birds`. If a like cannot be saved: `role="alert"` with `Your like was not saved`.',
    ],
    requirements: [
      'The first birds load when the page opens. `Show more` asks with the `next` of the last answer.',
      'Two quick taps on `Show more` are one question.',
      'A post that comes again keeps its first place, and takes the new data.',
      'A tap on `Like` changes the button and the number at once, and tells the server. Until the server has answered, this one button is disabled.',
      'If the server refuses, the button and the number go back, and the alert appears.',
      'An answer with birds can only know about your tap if it was asked after the server had saved it. All other answers must not change this heart or its number.',
      'If loading fails, the list stays, and `Show more` can be tapped again. The alert goes away with the next try.',
    ],
    constraints: ['Only React.', 'Every post is saved in one place. Lists contain ids.'],
    edgeCases: [
      'The next birds were asked before the tap, and arrive after the server has saved it. What do you know now?',
      'The next birds were asked after it was saved, and three other people have liked the bird, too. Whose number is right?',
    ],
    twist: {
      story: 'On Sunday, people scroll for an hour. The page holds two thousand birds, and older phones close it. Only a few answers may be in the page at the same time.',
      requirements: [
        '`api.ts` exports `MAX_PAGES`. At most this many answers in a row are in the page. If one more appears at the end, the first one leaves.',
        'If answers have left at the top, a button `Show earlier` stands above the feed. It brings back the one before, from memory and without a question. Then the last one leaves.',
        '`Show more` first shows answers that are already there. It only asks the server when there are none left.',
        'A heart is still there when its bird comes back.',
      ],
    },
    discovery: [
      'Two copies of the same thing will disagree one day. A store that keeps every post once turns “the kingfisher in the feed” and “the kingfisher on its own page” into the same kingfisher.',
      'An answer is as old as its question, not as new as its arrival. If you note when you asked, you can say what an answer cannot know.',
      'The list, its data and what is on the screen are three different things. As soon as they are separate, a window over the list is only a pair of numbers.',
    ],
    tradeoffs: [
      'A button is honest, and works with a keyboard. Most feeds press it by themselves, with an `IntersectionObserver`, shortly before the end.',
      'While one like is on its way, the button is locked. People who tap quickly notice that. The alternative is to remember only the last wish, and to send it when the first answer is there.',
      'A window of whole answers is simple. If the posts are very different in height, a virtual list with measured heights scrolls more smoothly.',
    ],
    production: [
      'When posts above the reader leave, the browser tries to hold the position (scroll anchoring). Check it in Safari, or keep an empty space of the same height.',
      'Save the ids and the position when somebody leaves the page, so that going back leads to the same bird.',
      'Give every article a place for screen readers: `aria-posinset`, and `aria-setsize="-1"`, because the end is not known.',
    ],
    interview: [
      'Why is the cursor better than a page number here, and where is it worse?',
      'How do you notice that an answer is too old for a change?',
      'What would you do if the same heart were on three pages of the app?',
    ],
  },
  drawing: {
    task: 'Draw the feed of the bird watchers. Show where the posts live, what is really in the page, and how the list goes on.',
    checklist: [
      { ask: 'What is on the screen, and how much of the list is it?', words: 'window|visible|viewport|virtual|screen|10 of', why: 'Only a window. A few posts are elements, and all others are data.' },
      { ask: 'Where does every post live exactly once?', words: 'store|cache|normali|by id|once', why: 'In a store, by its id. Then a like changes it everywhere.' },
      { ask: 'Who decides when it is time for more?', words: 'client|observer|before the end|prefetch|loader', why: 'A client that asks while some posts are still left. Then nobody sees a spinner.' },
      { ask: 'How do you tell the server where the list goes on?', words: 'cursor|after|next', why: 'With a cursor: after this post. A number would be wrong as soon as somebody posts something.' },
      { ask: 'Who knows the order of the posts?', words: 'feed service|feed api|server|ranking|service', why: 'A feed service. The page does not sort, or every phone has its own order.' },
      { ask: 'Where do the photos come from?', words: 'cdn|photo|image', why: 'From a CDN, in the size of the screen, and with width and height in the data.' },
      { ask: 'How do people hear about new posts?', words: 'new|news|live|poll|sse|socket|push', why: 'A line says how many there are. People decide when they want to see them.' },
      { ask: 'What happens at the moment when somebody taps on a heart?', words: 'heart|like|optimistic|at once|instant|rollback', why: 'It changes at once, and goes back if the server refuses.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'What is the difference between offset and cursor pagination?',
      a: 'An offset is a number: skip 20, then give me 10. A cursor is a place: give me 10 after this post. If something new comes in at the top, the number points to other posts, so people see some of them twice, or miss some after a deletion. The cursor does not care. It is also cheaper for the database on late pages, because it can use an index and does not have to count from the start. But a cursor cannot jump to page 7, so I keep offsets for tables in which people do that.',
    },
    {
      level: 'Senior',
      q: 'A feed gets slower the longer somebody scrolls. How do you find out why?',
      a: 'I look at what grows. In the DevTools I watch the number of DOM nodes, the event listeners and the JavaScript memory while I scroll for a minute. If the nodes grow, the list needs a window. If the memory grows although the nodes do not, something holds on to old posts: a listener, an observer that is never disconnected, or a cache without a limit. Then I record a performance profile of one scroll and look at what runs: rendering of the whole list, style and layout, or decoding photos that are far too large. Each of these has another repair, so I measure first.',
    },
    {
      level: 'Senior',
      q: 'When would you not use a virtual list?',
      a: 'When the list is short, up to a few hundred simple rows. Then `content-visibility: auto` or nothing at all is enough. A virtual list costs something: the search of the browser and printing miss posts that are away, screen readers need extra information about the position, and heights that are only known after rendering make the scrollbar jump. I also hesitate when people need to select or copy text over many rows. For a feed without an end the price is worth it, because the alternative is a page that dies.',
    },
    {
      level: 'Senior',
      q: 'Somebody opens a photo from the feed and goes back. How do you bring them to the same place?',
      a: 'Three things have to survive: the posts, their order, and the position. I keep the store outside of the page of the feed, so that it is still there after the change of the route. I remember the post at the top of the window and how far it was scrolled, not only pixels, because heights can change. On the way back I render the same ids first and set the position before the first paint. And I do not refresh the list at this moment. New posts are announced with a button. If the browser keeps the whole page in its back/forward cache, this even works without me, so I avoid what prevents it.',
    },
    {
      level: 'Senior',
      q: 'New posts arrive while somebody reads. What do you do?',
      a: 'I never insert something above the reader. A line, or a question every minute, tells the page how many new posts there are, and a small button at the top says so. A tap loads them and goes to the top. If somebody is already at the top, I may show them at once. For screen readers the number goes into a polite live region, but not with every single post. This way the feed is a little old, and nobody loses the place. For a live score I would decide the other way round.',
    },
    {
      level: 'Advanced',
      q: 'Your feed is sorted by a model for each person, and the order changes with every request. How do you page through it without doubles and holes?',
      a: 'A cursor that means “after this post” is not enough, because the post may have another place now. So the order has to stand still for one visit. The server computes the next few hundred ids once, keeps this list for a while under a session id, and the cursor is a place in this fixed list. The page then reads through a snapshot, and only the data of the posts is fresh. When the snapshot ends or is too old, the server makes a new one and leaves out what this person has already seen in it. The client still removes doubles by id, as a safety net. The price is memory on the server, and a feed that reacts to new interests only with the next snapshot. That is usually fine, and it is easy to explain.',
    },
  ],
  call: 'the feed of an app for people who watch birds. Everybody posts photos, and people scroll for a long time. After ten minutes the app gets slow, and many people see the same photo again and again',
  videos: ['U-sppvP1Vks', 'bom-VlyWMmg'],
} satisfies DesignBrief
