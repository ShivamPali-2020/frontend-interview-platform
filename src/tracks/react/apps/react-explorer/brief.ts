import type { AppBrief } from '@/kinds/apps'

export default {
  order: 7,
  title: 'The folder inside the folder',
  setting: 'A designer deletes one icon in your web editor, and every open folder snaps shut.',
  difficulty: 'Advanced',
  minutes: 75,
  concepts: ['recursion', 'tree updates', 'keyboard navigation'],
  locked: ['data.ts'],
  story: [
    'You work on a code editor that runs in the browser. The file list was written for one level of folders, then copied for a second, and copied again for a third.',
    'Yesterday someone created a fourth level. It does not show up at all.',
  ],
  problem: 'Folders contain folders. Drawing them, changing something deep inside and remembering what is open all have to work at any depth.',
  screen: [
    'An element with `role="tree"` and the name `Files`.',
    'Each file and folder has `role="treeitem"` and an `aria-label` with its name. Folders also have `aria-expanded`.',
    'The name is visible in an element of its own. Clicking it opens or closes a folder.',
    'Buttons `New file in {folder}` for each folder, and `Delete {name}` for everything except the top folder.',
    'A field `Name` while creating a file, with the messages `Enter a name` and `{name} already exists`.',
  ],
  requirements: [
    'Works at any depth. At first, only the top folder is open. The contents of closed folders are not in the page.',
    'In every folder, folders come first, then files. Both are alphabetical, ignoring upper and lower case.',
    '`New file in {folder}` opens the folder and shows a focused `Name` field. Enter creates the file and Escape cancels.',
    'Spaces around the name are removed. An empty name, or one that exists in the same folder, ignoring case, shows its message and creates nothing.',
    'Deleting a folder deletes everything inside it.',
    'Creating and deleting never change which other folders are open.',
  ],
  constraints: ['Only React.', 'Do not change the object in `data.ts`.'],
  edgeCases: ['Where do you keep what is open: in each folder, or in one place?', 'How much of the tree must be copied when one file is added?'],
  twist: {
    story: 'The editor is popular with people who never touch a mouse, and with projects of a thousand files. The first group gets stuck at the first folder. The second cannot find anything.',
    requirements: [
      'Exactly one `treeitem` has `tabindex="0"`, all others `-1`. It is the one last focused, or the top folder at first.',
      'Arrow down and up move focus through the visible items. Home and End go to the first and the last.',
      'Arrow right opens a closed folder, or moves to the first item of an open one. Arrow left closes an open folder; on anything else it moves to the parent. Enter opens or closes a folder.',
      'After deleting an item, focus moves to its parent folder.',
      '`Find file` shows only files whose name contains the text, ignoring case, with the folders that lead to them, opened. Clearing it restores what was open before.',
      'The checks look for a field `Find file` and the text `No files found`.',
    ],
  },
  discovery: [
    'A component that renders itself handles every depth. The data has the same shape at each level, and so does the code.',
    'Adding a file copies only the folders on the way to it. Everything else is shared with the old tree, which is why the update is cheap.',
    'For the keyboard, the tree is a list: the visible items from top to bottom. Flattening it once makes every arrow key simple.',
  ],
  tradeoffs: [
    'A flat table of items with parent ids makes updates and moves easy, and rendering a little harder. Large editors choose it.',
    'State inside each folder is simple, but it is lost when the folder unmounts and cannot be controlled from outside.',
    'One tab stop for the whole tree makes the page quick to cross. The buttons in each row then need another route, such as a menu.',
  ],
  production: [
    'Load the contents of a folder when it is first opened, and draw only the rows in view.',
    'Add `aria-level`, `aria-setsize` and `aria-posinset` if not all items are in the page.',
    'Offer undo after deleting. It is kinder than asking every time.',
  ],
  interview: [
    'Nested or flat data: which would you choose, and why?',
    'How would you add moving files by dragging?',
    'What is a roving tabindex, and what is the alternative?',
    'How would you keep a tree of 50,000 files fast?',
  ],
} satisfies AppBrief
