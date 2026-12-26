import type { IncidentBrief } from '@/kinds/incidents'

export default {
  order: 2,
  title: 'Valid, invalid, valid',
  setting: 'A shop checks the same voucher three times, and gets three answers. The customer stands at the desk and waits.',
  difficulty: 'Refresher',
  minutes: 25,
  concepts: ['debugging', 'text patterns', 'hidden state'],
  locked: ['shop.js'],
  story: [
    'A bookshop sells vouchers with codes such as `DIW-2041`. At the desk, somebody types the code, and the page says how much it is worth. Since last week, one can also paste a whole email, and the page finds all the codes in it.',
  ],
  reports: [
    { who: 'Tara, desk', at: '11:22', says: 'The page said that this voucher is no code. The customer got loud, I tried once more, and then it was fine. It feels like rolling a die.' },
    { who: 'Tara, desk', at: '11:41', says: 'I have looked closely now. The first time it works, the second time it does not, the third time it works again. Always.' },
    { who: 'Bela, second desk', at: '12:03', says: 'I pasted an email with two vouchers. It found both, but it says that the second one is no code.' },
  ],
  log: [
    '10:12:04 INFO Release 88 is live: paste a whole email',
    '11:20:31 INFO Check "DIW-2041" (8 characters): asks the shop',
    '11:20:31 INFO The shop says: DIW-2041 is worth 500',
    '11:20:44 WARN Check "DIW-2041" (8 characters): is no code',
    '11:20:52 INFO Check "DIW-2041" (8 characters): worth 500, remembered',
    '12:01:17 INFO Email with 2 codes: DIW-2041, EID-1187',
    '12:01:17 INFO Check "DIW-2041" (8 characters): worth 500, remembered',
    '12:01:17 WARN Check "EID-1187" (8 characters): is no code',
  ],
  problem: 'Check the code `DIW-2041` three times. Then paste `DIW-2041 and EID-1187`.',
  suspects: [
    { name: 'The server of the shop changes its mind', why: 'It was asked once, and it answered once. The "no code" in between came from the page alone.' },
    { name: 'Somebody types a space, or a wrong letter', why: 'The log shows the text and its length: eight characters, every time the same.' },
    { name: 'The voucher was used in the meantime', why: 'Then it would stay invalid. The third check says that it is worth 500 again.' },
    { name: 'The rule for codes remembers the last check', guilty: true, why: 'The same question gets another answer, always in turn, and only in the page. So something there changes with every check. And it began with a release that touched exactly this rule.' },
  ],
  screen: [
    'A text field `Code or email` and a button `Check`.',
    'For every code that was checked an item of a list, the last one at the bottom: the code, and then `is worth ₹ 500`, `is unknown` or `is no code`.',
  ],
  requirements: [
    'The same code always gets the same answer, however often somebody checks it.',
    'All codes in a pasted text are checked, in their order.',
    'A text without a code is still `no code`, and small letters are fine.',
  ],
  constraints: ['`shop.js` belongs to somebody else.', 'One can still paste a whole email.'],
  edgeCases: ['Why was it right before the release?', 'What do two checks after each other share?'],
  twist: {
    story: 'A week later, a grandmother buys a voucher at the till, goes to the desk with it, and hears: "Unknown." Somebody had tried this code a minute before, when it was not sold yet. Check `HOL-7710`, press `The till sells HOL-7710`, and check it again.',
    requirements: [
      'As soon as the till has sold a code, the next check knows it, also if it was unknown before.',
      'What a voucher is worth is still remembered. The shop is asked only once for it.',
    ],
  },
  discovery: [
    'A regular expression with the flag `g` has a memory. After `test` has found something, it notes the place behind it in `lastIndex`, and the next `test` begins there. In the next text, nothing comes after that place, so the answer is no. And then it begins at the front again.',
    'It is one object for the whole page, because it stands in a constant. So the second code of an email suffers from the first one.',
    'The flag came with the release, because `match` needs it to find all codes. Finding all and testing one are two jobs, so they get two rules.',
    'The second report has the same root: something remembers too much. "Unknown" is not a property of a code. It only means "not yet", so it does not belong into a memory without an end.',
  ],
  tradeoffs: [
    'Setting `lastIndex = 0` before every test repairs it as well. But everybody who uses the rule has to think of it.',
    'With `matchAll` or `match` for both jobs, one rule with `g` is enough: both work with the text and do not leave a place behind.',
    'No memory at all would be the simplest repair for the twist. It costs a request for every check, and the shop is slow.',
  ],
  production: [
    'Vouchers are money. The page may only look one up. Whether it can still be used, the server decides at the moment of paying.',
    'A page that answers whether a code exists invites people to try them all. The server needs a limit.',
  ],
  interview: [
    'What does the flag `g` change for `test`, for `match` and for `replace`?',
    'How do you find a mistake that happens every second time?',
    'What belongs into a cache, and what does not?',
    'Why is a constant not always constant?',
  ],
  report: {
    level: 'Senior',
    q: 'The rule for codes was tested, and the test was green. Why did it not find the mistake, and what do you change in your tests and in your code?',
    a: 'The test asked once for each code, with a fresh page. The mistake needs a second question. So a function that should always give the same answer gets a test that asks it twice: `isCode(code)` and again `isCode(code)`.\n\nIn the code: a regular expression with `g` or `y` never goes into a shared constant that somebody uses with `test` or `exec`. Both rules live in one small file, other files only get the functions, and a comment says why there are two.\n\nWhat I take from it: "It fails every second time" is a strong hint. It means that something is remembered between two calls. Then I do not look for the wrong line, but for the thing that both calls share.',
  },
} satisfies IncidentBrief
