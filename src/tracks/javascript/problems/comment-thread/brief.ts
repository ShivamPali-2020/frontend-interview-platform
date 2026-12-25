import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 5,
  title: 'Five thousand replies',
  setting: 'One post went viral. The comment section now takes nine seconds to appear, and half the replies are missing.',
  difficulty: 'Intermediate',
  minutes: 40,
  concepts: ['trees', 'Map lookups', 'complexity'],
  exports: ['buildThread'],
  story: [
    'Your community app receives comments as one flat list. The screen shows them as nested conversations.',
    'The current code searches the entire list again for every comment. With fifty comments nobody noticed. With five thousand, phones overheat.',
  ],
  problem: 'The server sends rows. People read conversations. Something has to turn one into the other, quickly and without losing anyone.',
  api: `buildThread(comments)
// comments: [{ id, parentId, text }], parentId is null at the top level
// returns the top-level comments, each with a replies array`,
  example: `buildThread([
  { id: 'a', parentId: null, text: 'First!' },
  { id: 'b', parentId: 'a', text: 'Congrats' },
])
// [{ id: 'a', ..., replies: [{ id: 'b', ..., replies: [] }] }]`,
  requirements: [
    'Every comment appears once, with its own fields and a `replies` array.',
    'Replies can be nested to any depth.',
    'Comments with the same parent keep their input order.',
    'A reply may come before its parent in the list.',
    'The input list and its objects are not changed.',
    'Building 20,000 comments takes well under a second. Ids can be any string.',
  ],
  constraints: ['No libraries.', 'Assume every parent exists, and that parents never form a loop.'],
  edgeCases: ['How often do you need to look at each comment?', 'What if you meet a reply before you have met its parent?'],
  twist: {
    story: 'Moderators start removing comments, and whole conversations vanish with them. Pages also load in parts, so some replies arrive without their parent. Then two people reply to each other ten thousand times for charity, and the page crashes.',
    requirements: [
      'A comment whose parent is not in the list becomes a top-level comment with `orphan: true`.',
      'A comment with `deleted: true` that still has visible replies stays, with `text` set to `null`.',
      'A deleted comment with no visible replies is left out. If that empties its deleted parent, the parent is left out too.',
      'Every comment gets `total`: how many comments below it, at any depth, are not deleted.',
      'A chain 10,000 replies deep must not overflow the call stack.',
    ],
  },
  discovery: [
    'A `Map` from id to comment turns "find my parent" from a search into a single step. Two short passes replace a loop inside a loop.',
    'Creating all the nodes before linking them is what makes the input order harmless.',
    'Removing and counting must happen from the leaves upward. Walking the list of visited nodes backwards does that without recursion.',
  ],
  tradeoffs: [
    'Recursion is easier to read and fine for shallow data. Depth that users control is a reason to avoid it.',
    'A nested tree suits rendering. A flat map of ids suits updating one comment. Many apps store the flat map and derive the tree.',
    'The server could send a tree, but flat lists are easier to paginate and cache.',
  ],
  production: [
    'Collapse deep branches and load them on demand. Nobody reads level 40.',
    'Use the comment id as the React key, so inserting a reply does not remount the thread.',
    'Rendering five thousand nodes is slow even with a perfect tree. Fix the algorithm first, then the rendering.',
  ],
  interview: [
    'What is the time and space cost of your version?',
    'A new reply arrives over a socket. How do you add it without rebuilding everything?',
    'How would you store this in state so that one like does not redraw the thread?',
    'When is a loop inside a loop perfectly fine?',
  ],
} satisfies ProblemBrief
