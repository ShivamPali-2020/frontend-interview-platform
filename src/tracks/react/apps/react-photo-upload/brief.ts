import type { AppBrief } from '@/kinds/apps'

export default {
  order: 16,
  title: 'Eight photos of a dent',
  setting: 'After an accident, somebody stands at the roadside with one bar of network. Eight uploads begin at once, and none of them ever ends.',
  difficulty: 'Intermediate',
  minutes: 65,
  concepts: ['choosing files', 'a queue with two places', 'cancelling and cleaning up'],
  locked: ['api.ts'],
  story: [
    'Whoever has an accident sends photos to the insurance company. The page takes everything that people choose, and sends all of it at the same time. If one photo fails, it begins with all of them again.',
    'The company has counted: half of the reports have no photo at all. Then somebody has to drive there and take them.',
  ],
  problem: 'Every photo has its own way through a bad network. People have to see where each one is, and one that is stuck must not stop the others.',
  screen: [
    'A field `Add photos`, in which one can choose several files.',
    'Each photo is a `listitem` with its file name and one of the texts `Waiting`, `Uploading`, `Done` or `Failed`.',
    'While it is being uploaded: an element with `role="progressbar"`, the file name as its name, and `aria-valuenow` from 0 to 100.',
    'For each photo a button `Remove {name}`, and if it has failed also `Try {name} again`.',
    'For each file that is not accepted: `{name} is not a photo` or `{name} is too large`, in an element with `role="alert"`.',
  ],
  requirements: [
    'New files are added to those that are there already. A photo that is in the list is not added again. It is the same if name, size and `lastModified` are the same.',
    'Only files whose `type` begins with `image/` are accepted, and only up to `MOST_BYTES`. The alerts belong to the last choice, and disappear with the next one.',
    '`upload(file, onProgress, signal)` from `api.ts` sends a photo. `onProgress` gets a number between 0 and 1.',
    'At most two photos are being uploaded at the same time. The others wait in the order of the list. As soon as one is done, has failed or is removed, the next one begins.',
    'A photo that fails does not change the others. `Try {name} again` makes it wait again.',
    '`Remove` takes a photo out of the list. If it is being uploaded, its signal is aborted.',
  ],
  constraints: ['Only React. No library for uploads.', '`api.ts` cannot be changed. Every fifth upload fails. Leave `sendReport` alone for now, the twist needs it.'],
  edgeCases: [
    'Somebody removes a photo and chooses it again, while the first upload is just ending. Which one does the answer belong to?',
    'In a real browser, choosing the same file twice in a row does not send a second `change`. What can you do about that?',
  ],
  twist: {
    story: 'The photos arrive. But three of them are called IMG_4711, nobody knows which one shows the dent, and after twenty photos the phone gets slow. The people in the office only ever look at the first one.',
    requirements: [
      'Each photo shows a preview: an `<img>` with the file name as `alt`, and an address from `URL.createObjectURL`. For each photo, one address is made, and only one.',
      'These addresses are given back with `URL.revokeObjectURL`: when the photo is removed, and for all photos when the page goes away. Then, running uploads are aborted as well.',
      'Files can also be dropped (`drop`) on an element with the `aria-label` `Drop photos here`. The same rules hold for them.',
      'Each photo except for the first one has a button `Move {name} up`.',
      'A button `Send report` calls `sendReport(ids)` with the ids from `upload`, in the order of the list. It is disabled without photos, and as long as one of them is not done.',
    ],
  },
  discovery: [
    'The list is the queue. Whoever is `Waiting` begins as soon as fewer than two are `Uploading`. Nobody has to keep a second list.',
    'The name of a file is no identity. Give each photo a number when it is added, and late answers find only the photo that they belong to.',
    'What you open, you have to close: signals, addresses, listeners. A cleanup function is the place for it.',
  ],
  tradeoffs: [
    'Two at the same time is a guess. On a good network more would be faster, on a bad one each photo gets less.',
    'Making photos smaller before sending them saves most of the waiting. It costs battery, and the insurance company loses details.',
    'Sending in pieces lets an upload go on after a break. It needs a server that can put the pieces together.',
  ],
  production: [
    'The server checks the type and the size again. A name that ends in `.jpg` proves nothing.',
    'Photos contain the place where they were taken. Tell people, or remove it.',
    'Warn before somebody leaves the page while uploads are running, and only then.',
  ],
  interview: [
    '`fetch` cannot tell how much has been sent. What do people use for the progress bar?',
    'How would you keep going when somebody closes the tab?',
    'How do you test a queue without waiting for real uploads?',
    'What happens in memory if you never call `revokeObjectURL`?',
  ],
} satisfies AppBrief
