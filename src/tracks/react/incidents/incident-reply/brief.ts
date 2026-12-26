import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 3,
  title: 'The answer that went to Meera',
  setting: 'Support answers one customer, and another one gets the message, with a name and an address in it. It happens a few times a day, and only to those who are quick.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['debugging', 'state over time', 'privacy'],
  locked: ['server.ts'],
  story: [
    'The support team of an online shop answers customers all day. An answer leaves three seconds after "Send", so that one can still take it back.',
  ],
  reports: [
    { who: 'Meera Joshi, customer', at: '14:25', says: 'You have just written me: "Hello Arjun, your parcel is waiting at 14 Temple Road." Who is Arjun, and who gets to read my address?' },
    { who: 'Priya, support', at: '14:31', says: 'I am sure that I wrote it in Arjun’s conversation. I saw his name on top. Then I went on with the next one.' },
    { who: 'Sam, support', at: '14:40', says: 'This has never happened to me. But I wait until the answer stands in the conversation before I go on.' },
  ],
  log: [
    '09:00:00 INFO Release 61 is live: answers can be taken back for 3 seconds',
    '14:24:10 INFO Priya opens the conversation with Arjun (118)',
    '14:24:52 INFO Priya presses Send',
    '14:24:54 INFO Priya opens the conversation with Meera (121)',
    '14:24:55 INFO POST /conversations/121/messages 201',
    '14:26:07 INFO Sam presses Send in the conversation with Ines (130)',
    '14:26:10 INFO POST /conversations/130/messages 201',
  ],
  problem: 'Write an answer to Arjun, press `Send`, and open the next conversation at once. Then look where your answer has gone.',
  suspects: [
    { name: 'The server mixes up two customers', why: 'The request already names conversation 121. The server did what it was told.' },
    { name: 'Priya was in the wrong conversation', why: 'The log shows Arjun’s conversation at the moment of "Send". Meera’s came two seconds later.' },
    { name: 'It is decided too late who gets it', guilty: true, why: 'Between "Send" and the request there are three seconds. Priya went on in that time, Sam did not. So the page asks who the customer is when the time is over, and not when somebody presses "Send".' },
    { name: 'The list of customers has moved under the mouse', why: 'Then Priya would have opened the wrong conversation. But the right one was open, and only the answer took another way.' },
  ],
  screen: [
    'For every customer a button with the name, in the navigation `Customers`.',
    'The open conversation as a region with the name `Conversation with {name}`. In it are the messages, a text field `Your answer` and a button `Send`.',
    'While an answer waits: a button `Take back the answer to {name}`.',
  ],
  requirements: [
    'An answer goes to the customer in whose conversation somebody pressed `Send`, whatever happens in the three seconds after it.',
    'Then it also stands in that conversation.',
    'While it waits, the page names the right customer, and the answer can be taken back from everywhere.',
  ],
  constraints: ['`server.ts` belongs to somebody else.', 'The three seconds stay. Support likes them.', 'Nobody may be kept from opening another conversation in the meantime.'],
  edgeCases: ['Which value does a function see that was made before the last render?', 'When is an old value a mistake, and when is it exactly what you need?'],
  twist: {
    story: 'Two days later, Meera gets a message for Arjun again. This time, nobody had pressed `Send` for Arjun. Priya had begun to write to him, the phone rang, and she opened Meera’s conversation. The text for Arjun still stood in the field.',
    requirements: [
      'Every conversation has a draft of its own. It is still there when one comes back.',
      'If somebody answers two customers within three seconds, both answers go out, and each one can be taken back without the other.',
    ],
  },
  discovery: [
    'The code reads the customer from a ref that always holds the latest one. That pattern is made for callbacks that need the newest value. Here, the value from the moment of the click is the right one.',
    'The function that runs on "Send" already has it: every render has its own `customer`, and the timer that starts there keeps it. The ref replaced a right value by a wrong one. Chapter [[snapshots]] has more about it.',
    'The draft is the same mistake in another form. The text field stands at the same place for every customer, so React keeps its state. What belongs to one customer has to be saved under that customer, or the field needs a `key`.',
    'And one `pending` for all answers is one place for many things. As soon as there can be two of something, it is a list.',
  ],
  tradeoffs: [
    'A `key` on the form empties it when one goes to another customer. That is one word, but the draft is lost. Drafts by customer cost a little more, and support has less to type.',
    'Sending at once and deleting on "Take back" would need no timer in the browser. But the customer may have read it by then.',
    'With the timer on the server, an answer also goes out when the tab is closed within the three seconds.',
  ],
  production: [
    'If the tab is closed while an answer waits, it is lost. Ask before the page closes, or send it at once.',
    'A message to the wrong person can be a breach of data protection, with a deadline for reporting it. Know whom you have to call before it happens.',
  ],
  interview: [
    'What does "stale closure" mean, and why is it none here?',
    'When does React keep the state of a component, and when does it begin again?',
    'What is a ref good for, if it can cause something like this?',
    'How do you test something that only happens to quick people?',
  ],
  report: {
    level: 'Senior',
    q: 'An answer with a name and an address went to a stranger, and your tests were green. Which test was missing, and what else do you change?',
    a: 'What was missing is a test that does something between "Send" and the request: press "Send" for Arjun, open Meera, let three seconds pass, and look who got the message. Our tests waited politely, like Sam.\n\nIn the code: whoever sends something passes along to whom it goes. The function that sends takes the customer as an argument, so it cannot ask a changing "current" one. A ref with the latest value needs a reason in a comment.\n\nOn the server: the text begins with "Hello Arjun", but it goes to Meera. A check for that would only be a net, and no repair.\n\nFor the people: we tell both customers what has happened, and ask Meera to delete the message. Then we search the log for every answer that was sent to another conversation than the one that was open, because it was surely not only this one.',
  },
} satisfies IncidentBrief
