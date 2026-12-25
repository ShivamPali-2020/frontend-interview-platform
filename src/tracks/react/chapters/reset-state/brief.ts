import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 3,
  order: 2,
  title: 'The apology that went to the wrong person',
  setting: 'You write to Asha. Farhan gets the message, and fifty rupees.',
  minutes: 14,
  concepts: ['Keys', 'State and position', 'Identity', 'Reset'],
  story: [
    'With eight people, Dabba can answer its customers the same day. There is a page for it: you choose a customer, write a message, and add a voucher if something went wrong.',
    'Asha\'s lunch was late today. You write: "Sorry, your lunch was late", and tick the voucher of ₹50. Before you can send it, Farhan calls with a question. You click on Farhan, answer, and see a message that is ready to go. You press "Send", as always.',
    'Farhan, whose lunch arrived on time, is surprised and fifty rupees richer. Asha is still waiting for an answer.',
  ],
  observe: [
    'Write an apology to Asha and tick the voucher.',
    'Click on Farhan. Look at the name, the message and the voucher.',
    'Press "Send" and read who gets what.',
  ],
  predict: {
    question: 'You click on another customer, and `Message` gets a new `customer`. What happens to its state?',
    options: [
      'React sees new props and creates a new component with empty state.',
      'The state stays. For React, it is the same component at the same place.',
      'The text stays, because it is typed. The voucher is reset, because it is a checkbox.',
    ],
    answer: 1,
    why: 'New props are an ordinary update. There was a `Message` at this place, and there still is one, so it keeps all of its state. React cannot know that "another customer" means "another form" to you.',
  },
  discovery: [
    'React does not know customers. It knows places. At this place there was a `Message`, now there is a `Message`, so nothing has to begin again.',
    'That is a good rule most of the time. When the price of a dish changes, you do not want the amount next to it to jump back to 1. But here, the component is **about** somebody. If this somebody changes, everything that was written for them must go.',
    'You could write an effect that clears the text when the customer changes. But this form already has three states, and the effect must know all of them. And for a moment, Farhan would still see the apology.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['You render', 'React compares', 'The state'],
    frames: [
      { note: 'You open the page for Asha. React mounts `Message` and gives it an empty state.', at: [['<Message to="Asha">'], ['a new place'], ['text: empty']] },
      { note: 'You write an apology. The state belongs to this place on the page.', at: [['<Message to="Asha">'], ['the same Message'], ['text: "Sorry"']] },
      { note: '**Without a key**, you switch to Farhan. Same place, same type: React keeps the component and its state. Only the prop is new.', at: [['<Message to="Farhan">'], ['the same Message'], ['!text: "Sorry"']] },
      { note: '**With a key**, it begins again: this is the message to Asha.', at: [['<Message key="asha">'], ['the key is asha'], ['text: "Sorry"']] },
      { note: 'You switch to Farhan. Another key means another component. The old one is unmounted, and its state goes with it.', at: [['<Message key="farhan">'], ['+another key'], ['+text: empty']] },
    ],
  },
  challenge: 'When you choose another customer, the whole form must be empty: the message, the voucher and the line that says what was sent. While you write to one customer, nothing may get lost.',
  fix: [
    'One word in `App`:',
    { code: `<Message key={customer.id} customer={customer} />` },
    'Now React knows that every customer has a form of their own. When the id changes, it unmounts the old `Message` with all of its state and mounts a new one. If somebody adds a fourth state to the form next month, it is reset, too, without a change here.',
    'The key belongs where the component is **used**, because only there it is clear what it is about. `Message` itself has not changed at all.',
  ],
  twist: {
    story: 'The support team is happy, for a day. Then they ask: "When I go back to Asha, can my half-written message still be there? But only for Asha." What now?',
    answer: [
      'Now a message has to live longer than the form, so the form is the wrong home for it. Chapter [[lifecycle]] had the rule: place a state where it lives as long as people need it.',
      { code: `const [drafts, setDrafts] = useState<Record<number, string>>({})\n…\n<Message\n  key={customer.id}\n  text={drafts[customer.id] ?? ''}\n  onText={(text) => setDrafts({ ...drafts, [customer.id]: text })}\n/>` },
      'The parent keeps one draft for each customer, by id. The key can stay for the states that should still be reset, such as the voucher.',
      'If the drafts must survive a reload, they need a home outside React: `localStorage`, or better the server, because a colleague may take over tomorrow.',
    ],
  },
  practices: {
    do: [
      'Give a component a `key` if it is about one person, one order or one document.',
      'Put the key on the smallest component that has to start fresh.',
      'Keep the elements around a component the same, and put only what comes and goes into conditions.',
    ],
    avoid: [
      'Clearing states with an effect when a prop changes. It is late, and it forgets the next state.',
      'Keys that are new at every render, such as `Math.random()`. Nothing would ever keep its state.',
      'Different elements around the same component in two branches of a condition.',
    ],
  },
  review: [
    'A new key costs a complete rebuild: elements, effects, loading. For a form this is nothing. For an editor with a long document you may prefer to reset by hand.',
    'Whoever reads `key={customer.id}` learns something about the product: another customer, another form. An effect with four setters says the same thing in a way that nobody can read.',
    'Losing a half-written text can also be the bug. Ask what people expect when they come back, before you decide for them.',
  ],
  questions: [
    { level: 'Core', q: 'What is a `key` good for outside of lists?', a: 'It gives a component an identity. If the key changes, React unmounts the old component with all of its state and mounts a new one. So `<Form key={userId} />` starts with an empty form for every user, without an effect and without a list of setters.' },
    { level: 'Core', q: 'Why does `{vip ? <Counter color="gold" /> : <Counter color="grey" />}` keep its count when `vip` changes?', a: 'Because React does not see the condition, only the result. Before and after, there is a `Counter` at the same place, so it is the same component with new props. If the count should begin again, the two need different keys.' },
    { level: 'Senior', q: 'A banner appears at the top of a page, and a form below it loses its content. What is your first suspicion?', a: 'The structure around the form changed. Perhaps the version with the banner has another element around the form, or a fragment where there was none. At that place there is now another type, so React throws away everything below it. I keep the frame the same and make only the banner conditional.' },
    { level: 'Senior', q: 'What does it cost to reset a component by changing its key?', a: 'React removes all of its elements and builds them again. Effects are cleaned up and started, data may load again, and focus and scroll position are lost. For a form nobody notices. For a large part of the page it can, so I put the key as low as possible.' },
    { level: 'Senior', q: 'A chat must keep one draft for each contact. How do you design the state?', a: 'A draft lives longer than the open chat, so it cannot live in the chat component. I keep a record of drafts by contact id in the parent or in a store, and pass the current one down. The chat still gets the contact id as key, so that everything else in it starts fresh.' },
  ],
  practice: ['react-form-builder', 'mini-react'],
  docs: ['learn/preserving-and-resetting-state', 'learn/understanding-your-ui-as-a-tree', 'learn/rendering-lists', 'learn/you-might-not-need-an-effect'],
} satisfies ChapterBrief
