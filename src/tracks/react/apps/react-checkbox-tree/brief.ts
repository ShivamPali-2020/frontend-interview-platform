import type { AppBrief } from '@/kinds/apps'

export default {
  order: 11,
  title: 'The key to the second floor',
  setting: 'A nurse gets access to the whole second floor of a hospital. The pharmacy is on the second floor, too.',
  difficulty: 'Intermediate',
  minutes: 55,
  concepts: ['derived state in a tree', 'half ticked boxes', 'recursion'],
  locked: ['data.ts', 'api.ts'],
  story: [
    'In a hospital, every card opens certain doors. The page where the doors are ticked remembers a tick for each door, each floor and each building. Since somebody has changed a single door, the floor above it is still ticked.',
    'Last week, a surgeon stood in front of a closed operating room. On the screen, everything was green.',
  ],
  problem: 'A tick on a floor is no fact of its own. It is a summary of its doors, and it must never say anything else.',
  screen: [
    'A checkbox for each place, with its name. If only some of its doors are ticked, it is half ticked (`indeterminate`).',
    'For each group, a button `Show {name}` with `aria-expanded`, which opens and closes it.',
    'The number of open doors, for example `3 of 12 doors`.',
  ],
  requirements: [
    'A place with `children` is a group, all others are doors. Groups can contain groups, at any depth.',
    'At first, the doors in `opened` are ticked, and all groups are closed. The contents of a closed group are not in the page.',
    'A group is ticked if all doors below it are ticked, and half ticked if only some are.',
    'A click on a group that is not ticked or half ticked ticks all doors below it. A click on a ticked one takes all of them away.',
    'The number counts only doors, never groups.',
    'A group without a single door below it is never ticked, and its checkbox is disabled.',
  ],
  constraints: ['Only React.', '`data.ts` and `api.ts` cannot be changed. Leave `api.ts` alone for now, the twist needs it.'],
  edgeCases: ['Which ticks do you have to save, and which can you calculate?', 'What does `every` say about an empty list?'],
  twist: {
    story: 'The page works, so the hospital gives it to everybody who has cards to hand out. Three hours later, forty people have the key to the pharmacy, because it stands in the middle of the second floor.',
    requirements: [
      'Doors with `fixed: true` stay as they are, and their checkboxes are disabled. A group changes only its other doors. If none are left, it is disabled as well.',
      'If all doors of a group that can be changed are ticked already, a click on the group takes them away, also when it is only half ticked because of a fixed door.',
      'A field `Find a door` shows only the doors whose name contains the text, ignoring upper and lower case, and the groups that lead to them, opened. Without text, everything is as it was before.',
      'While somebody searches, a group stands only for the doors that are shown: with its tick, and with what a click changes. The number of doors still counts all of them.',
      'A button `Save` calls `saveCard({ added, removed })` from `api.ts` with the ids of the doors that differ from the last saved state. If nothing differs, it is disabled.',
    ],
  },
  discovery: [
    'Only the doors have a state. Everything above them is calculated while drawing, so it cannot be wrong.',
    'With one small function that lists all doors below a place, ticking, half ticking, counting and searching are one line each.',
    'Searching does not need rules of its own. You draw a smaller tree with the same component.',
  ],
  tradeoffs: [
    'To calculate the doors of each group again and again is wasted work. For a hospital, nobody notices it. For a hundred thousand files, calculate from the bottom to the top, once.',
    'Saving the differences avoids that two people overwrite each other. Saving the whole list is simpler, and the last one wins.',
    'To save "the whole second floor" instead of single doors means that new rooms come along by themselves. That is a decision for the hospital, not for you.',
  ],
  production: [
    'A click on a big group deserves a sentence: "This opens 48 doors."',
    'The server checks every change again. A disabled checkbox protects nothing.',
    'Keep a history of who gave which key to whom.',
  ],
  interview: [
    'Where would the first version of this page break, and why?',
    'How would you find out how many doors changed without comparing all of them?',
    'What if the tree is loaded piece by piece, and you do not know all doors yet?',
    '`indeterminate` is no attribute in HTML. How does it get to the checkbox?',
  ],
} satisfies AppBrief
