import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 1,
  order: 4,
  title: 'The note that moved to the wrong lunch',
  setting: 'Asha is allergic to peanuts. The warning is now on somebody else\'s order.',
  minutes: 12,
  concepts: ['Lists', 'Keys', 'Identity'],
  story: [
    'The kitchen now has a screen of its own. Every order is a row, and the cook can type a note: "less salt", "two spoons".',
    'Asha\'s order is second in the list. The cook types "NO PEANUTS" next to it. Then the first order is finished and removed.',
    'The note is now next to Ravi. Asha\'s row is empty. Somebody notices in time. Nobody at Dabba forgets that morning.',
  ],
  observe: [
    'Type "no peanuts" in the note field next to Asha.',
    'Press "Done" on the first order, Imran.',
    'Check who has the warning now.',
  ],
  predict: {
    question: 'The orders array is correct. Only the notes are wrong. What did React do when the first row went away?',
    options: [
      'It removed the last row, and gave the remaining rows new names.',
      'It removed the first row, and moved the notes up by mistake.',
      'It built the whole list again, and lost track of the notes.',
    ],
    answer: 0,
    why: 'The keys were 0, 1, 2 and became 0, 1. So React concluded that row 2 had disappeared, and that rows 0 and 1 got new text. The inputs, with what you typed, stayed where they were.',
  },
  discovery: [
    'You make a list with `map`: data in, elements out. React then needs to know which element is which when the list changes. That is what `key` is for.',
    'Imagine a class photo. If you identify children by their place in the row, then everybody becomes somebody else when the first child leaves. If you identify them by name, one child is missing and the others are who they were.',
    { code: `orders.map((order, index) => <Row key={index} … />)     // place in the row\norders.map((order) => <Row key={order.id} … />)         // name` },
    'With a stable key, React matches old and new rows, keeps their state and DOM, and moves them if necessary. With an index it matches by place, so state sticks to the place and not to the order.',
    'A key must be unique among its siblings and the same on every render. It comes from your data: an id from the database, or one that you create when the item is created. `key={Math.random()}` is the worst choice, because every row is new on every render.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Orders', 'key={index}', 'key={order.id}'],
    frames: [
      { note: 'Three orders. The cook wrote a note for Asha, who is second.', at: [['Imran', 'Asha', 'Ravi'], ['0: Imran', '1: Asha + note', '2: Ravi'], ['a7: Imran', 'b2: Asha + note', 'c9: Ravi']] },
      { note: 'Imran is done and leaves the data.', at: [['Asha', 'Ravi'], ['0: Imran', '1: Asha + note', '2: Ravi'], ['a7: Imran', 'b2: Asha + note', 'c9: Ravi']] },
      { note: 'By index, key 2 is missing, so React removes the last row. The note stays in place 1, which is now Ravi.', at: [['Asha', 'Ravi'], ['0: Asha', '!1: Ravi + note'], ['a7: Imran', 'b2: Asha + note', 'c9: Ravi']] },
      { note: 'By id, key a7 is missing. React removes exactly that row, and the note stays with Asha.', at: [['Asha', 'Ravi'], ['0: Asha', '!1: Ravi + note'], ['+b2: Asha + note', 'c9: Ravi']] },
    ],
  },
  challenge: 'Make the note stay with its order when other orders are finished.',
  fix: [
    'One word changed: `key={order.id}`. The row keeps its identity, so everything that lives inside it stays, including text React does not even know about.',
    'Look again at the console before the fix. There was no warning. React warns when a key is missing, but it cannot know that your key is wrong.',
  ],
  twist: {
    story: 'On the profile page you can switch between customers. The form keeps the text typed for the previous customer. A teammate suggests an effect that clears every field. You smile and add one attribute. Which one?',
    answer: [
      { code: `<CustomerForm key={customer.id} customer={customer} />` },
      'A key works on any element, not only in lists. A different key means a different thing, so React throws the old form away and starts a new one with fresh state.',
      'This is the cleanest way to reset state. An effect would first draw the old text and then clear it, and would have to know every field.',
    ],
  },
  practices: {
    do: [
      'Use an id from the data.',
      'For items without an id, create one when the item is created, with `crypto.randomUUID()`.',
      'Change the key on purpose to reset a component.',
    ],
    avoid: [
      'The index as key, when items can be added, removed, sorted or filtered.',
      'Keys made during render, such as `Math.random()`.',
      'Copying data from a list into other state by position.',
    ],
  },
  review: [
    'The index is safe when three things are true: the list never reorders, items are never inserted or removed in the middle, and rows have no state or inputs. A static footer menu qualifies.',
    'Wrong keys are also slow. Inserting at the top with index keys changes every row. With ids it inserts one.',
    'Keys only need to be unique among siblings. Two lists on a page can use the same ids.',
  ],
  questions: [
    { level: 'Core', q: 'What is a key for?', a: 'It gives an element a stable identity among its siblings. React uses it to match the previous list with the next one, so it can keep state and DOM for items that stay, move items that moved, and remove only what left.' },
    { level: 'Core', q: 'When is it a problem to use the index as key?', a: 'When the list can be reordered, filtered, or changed in the middle. State and DOM then stay with the position, not with the item: inputs show wrong text, animations jump, and more DOM is changed than needed. For a static list without state it is fine.' },
    { level: 'Senior', q: 'How does React decide whether to keep or reset the state of a component?', a: 'By position in the tree, type and key. Same type and key in the same place means same component, so the state stays. A different type or key means unmount and mount. That is why `key={userId}` resets a form.' },
    { level: 'Senior', q: 'What does React do with children that have no key?', a: 'It compares them by position and warns for arrays. If an item is added at the start, every following child is compared with the wrong one, so React changes them all instead of inserting one node.' },
    { level: 'Senior', q: 'A form must reset when the selected user changes. Effect or key? Why?', a: 'Key. The effect renders once with the old values, then again with cleared ones, and must be extended for every new field. A key states the intent: this is another form. The cost is mounting again, which is normally fine.' },
  ],
  practice: ['mini-react', 'react-form-builder', 'react-table'],
  docs: ['learn/rendering-lists', 'learn/preserving-and-resetting-state'],
} satisfies ChapterBrief
