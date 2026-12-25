import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 25,
  title: 'The upload that started over',
  setting: 'A teacher uploads a 2 GB video from a school. At 94 percent the wifi drops, and the bar returns to zero.',
  difficulty: 'Advanced',
  minutes: 60,
  concepts: ['chunking', 'pause and resume', 'AbortSignal'],
  exports: ['createUpload'],
  story: [
    'Your learning platform sends each file as one long request. A single interruption throws away an hour of waiting.',
    'Teachers have started uploading at night, from home, and hoping. The support team calls it "the prayer feature".',
  ],
  problem: 'A large file is all or nothing. If it travelled in pieces, an interruption would cost seconds instead of an hour.',
  api: `createUpload({ size, chunkSize, sendChunk, onProgress })
// sendChunk(index, start, end) returns a promise; end is not included
// onProgress(fraction) is optional
// returns { start() }, which returns a promise`,
  example: `const upload = createUpload({ size: 25, chunkSize: 10, sendChunk, onProgress })
await upload.start()
// sendChunk(0, 0, 10), then (1, 10, 20), then (2, 20, 25)
// onProgress(0.4), then (0.8), then (1)`,
  requirements: [
    'Splits the file into chunks of `chunkSize` bytes. The last one may be smaller.',
    'Sends the chunks one after another, in order.',
    'After each chunk, calls `onProgress` with the fraction of bytes that have arrived.',
    'The promise resolves when every chunk has been sent.',
    'An empty file resolves without sending anything.',
    'Assume for now that every chunk succeeds.',
  ],
  constraints: ['No libraries.', 'Work with numbers only. Reading the file is the job of `sendChunk`.'],
  edgeCases: ['Why measure progress in bytes and not in chunks?', 'What must the server do with chunks that arrive twice?'],
  twist: {
    story: 'Teachers want to pause when the lesson starts. The school network drops single chunks all day. One chunk at a time leaves most of the connection unused, and closing the laptop still loses everything.',
    requirements: [
      '`parallel` chunks may be in progress at once, starting in order. The default is 1.',
      'A chunk that fails is tried again up to `retries` more times. The default is 0.',
      'If a chunk still fails, `start` rejects with its error, running chunks are aborted and nothing more is sent. Calling `start()` again sends only what is missing.',
      '`pause()` stops sending. `sendChunk` receives an `AbortSignal` as its fourth argument, which is aborted. The promise from `start` stays pending.',
      '`resume()` continues with all chunks that had not finished, including the interrupted ones. An interruption does not count as a failed try.',
      '`completed` lists chunk numbers that arrived in an earlier session. They are not sent again and count towards progress.',
    ],
  },
  discovery: [
    'The set of finished chunks is the whole truth. Pausing, failing, resuming and closing the laptop are all the same case: work out what is missing and send it.',
    'Every session gets its own signal. Late answers from an old session check it and stay silent.',
    'You combined a worker pool, retries and cancellation. Large features are often familiar pieces with careful seams.',
  ],
  tradeoffs: [
    'Small chunks lose less when they fail but cost more requests. Between 5 and 10 MB is common, and storage services may set a minimum.',
    'More parallel chunks fill a fast connection and choke a slow one. Adjusting the number while uploading is better than guessing.',
    'Uploading directly to storage with signed links spares your servers but moves more logic into the browser.',
  ],
  production: [
    'Identify a file by name, size and modification date, so that a returning person can continue.',
    'Use `File.slice`, which does not read the file into memory.',
    'Send a checksum for each chunk, and let the server confirm the whole file at the end.',
    'Compare with the `tus` protocol and S3 multipart uploads before inventing your own.',
  ],
  interview: [
    'How does the server know which chunks it has?',
    'How would you continue after the browser was closed?',
    'Would a Web Worker or service worker help here?',
    'How would you show an honest estimate of the remaining time?',
  ],
} satisfies ProblemBrief
