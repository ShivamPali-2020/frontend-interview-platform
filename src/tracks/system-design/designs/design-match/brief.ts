import type { DesignBrief } from '@/kinds/designs'

export default {
  order: 10,
  roles: ['frontend'],
  setting: 'The last ball. On your phone, the bowler is still running. Behind the wall, the neighbours are cheering already.',
  difficulty: 'Advanced',
  concepts: ['video that adapts', 'behind the live moment', 'canvas and workers'],
  plan: {
    label: 'The cutter makes pieces of video in several sizes from the picture of the stadium. The CDN copies them. The loader in the page fetches the best size that is there in time, and keeps some seconds in store for the picture. The score service sends each score with its second of the match, and the page shows it when the picture is there. The page reports what people see to the numbers.',
    width: 640,
    height: 344,
    boxes: [
      { id: 'stadium', label: 'Stadium', x: 0, y: 24, w: 110, colour: 'pink' },
      { id: 'cutter', label: 'Cutter', x: 232, y: 24, w: 110, colour: 'pink' },
      { id: 'cdn', label: 'CDN', x: 520, y: 24, w: 90, colour: 'green' },
      { id: 'score', label: 'Score', x: 0, y: 154, w: 110, colour: 'yellow' },
      { id: 'picture', label: 'Picture', x: 0, y: 284, w: 110, colour: 'blue' },
      { id: 'store', label: 'Store: 10 s', x: 227, y: 284, w: 120, colour: 'blue' },
      { id: 'loader', label: 'Loader', x: 515, y: 284, w: 100, colour: 'blue' },
    ],
    wires: [
      ['stadium', 'cutter', 'camera'],
      ['cutter', 'cdn', 'pieces in 6 sizes'],
      ['cdn', 'loader', 'HTTP'],
      ['loader', 'store', 'best size in time'],
      ['store', 'picture', 'plays'],
      ['stadium', 'score', 'each ball'],
      ['score', 'picture', 'at second 44'],
    ],
    notes: [
      { text: 'hearts: canvas, in a worker', x: 226, y: 150 },
      { text: 'numbers: who stands still?', x: 226, y: 200 },
    ],
  },
  build: {
    title: 'One match, four sizes',
    minutes: 80,
    locked: ['stream.ts', 'player.ts', 'Picture.tsx'],
    story: [
      'Every half a minute, the train goes into a tunnel, and the picture stands still. Next to you, somebody watches the same match on the same line. Their picture gets blurred for a while, and it never stops.',
      'Your page always asks for the sharpest picture, one piece at a time, and only when almost nothing is left. And as soon as one piece gets lost, the match is over.',
    ],
    problem: 'Build the part of a video player that decides what to load next, and when. It takes the best picture that the line can carry.',
    screen: [
      'The locked `Picture` draws the match. The white bar at its bottom shows how much is in store.',
      'A select with the label `Picture`. It offers `Auto`, `360`, `540`, `720` and `1080`, and begins with `Auto`.',
      'The score in an element with `role="status"` and the name `Score`. It works already.',
    ],
    requirements: [
      'Load the pieces one after the other, beginning with number 0, and give each one to the player with `add()`. Never load two at once.',
      'With ten seconds or more in store, load nothing. As soon as there is less, go on.',
      'With less than four seconds in store, the next piece has the smallest size.',
      'Otherwise, the line decides. A piece weighs `rate` times its two seconds. Divided by the `seconds` that it has needed, that is the speed of the line. Of the last three pieces, the slowest one counts.',
      'Take the best size whose `rate` is not more than 70 % of this speed. If none fits, take the smallest one. Upwards, go only one size at a time. Downwards, go at once.',
      'If somebody chooses a size, all pieces that are asked for afterwards have this size, whatever the line says. With `Auto`, the rules decide again.',
      'If a piece gets lost, `load()` throws. Wait for one second, and then ask for the same piece in the smallest size.',
    ],
    constraints: ['Only React.', 'The rule for the size is a pure function. It knows neither the player nor React.'],
    edgeCases: [
      'Somebody chooses a size while a piece is on its way.',
      'The player tells you something twenty times in a second. How often do you load?',
      'The tunnel is over. How long does it take until the picture is sharp again, and why is that good?',
    ],
    twist: {
      story: 'The score says “Pune 156”, and in the picture the bowler is still running. The score comes straight from the stadium, and the picture is some seconds behind. People are angry: you have told them the end of the film.',
      requirements: [
        'Every score has `at`, the second of the match to which it belongs. Show it only when the picture has reached this second. The player knows it: `time()`.',
        'One always sees the latest score that the picture has reached. Before the first one, the line is empty.',
        'Scores can arrive in the wrong order, and twice.',
      ],
    },
    discovery: [
      'The player does not ask how fast the line is. It looks at how long the last pieces took. That is the only measurement that counts.',
      'The store buys time to notice a change. It does not make the line faster.',
      'Going up slowly and down at once is not fair, but a picture that is a little blurred for too long hurts less than one that stands still.',
    ],
    tradeoffs: [
      'The slowest of three pieces is careful. After a tunnel, the picture stays small for some seconds longer than necessary.',
      'A large piece that was asked for just before the tunnel blocks the line. Real players cancel it, and ask for a small one.',
      'Ten seconds in store are ten seconds behind the stadium. A film can store minutes, a match cannot.',
    ],
    production: [
      'Take a proven library, or let the browser play the list of pieces itself. Write your own rule only if you can measure that it is better.',
      'Do not load 1080 lines for a player that is 300 points wide. And respect people who save data.',
      'Send home how often and how long the picture stood still, together with the size and the country. Without these numbers, you learn it from the newspaper.',
    ],
    interview: [
      'Why does the slowest of the last three pieces count, and not the average?',
      'What happens in your code between the moment when a piece gets lost and the next request?',
      'How would you cancel a piece that takes too long, and what would you have to be careful about?',
    ],
  },
  drawing: {
    task: 'Draw the way of one ball, from the camera to a million phones. Show where pieces wait, who chooses the size of the picture, and how the score appears at the right moment.',
    checklist: [
      { ask: 'What turns an endless picture into something that a phone can load?', words: 'cut|piece|segment|chunk', why: 'It is cut into pieces of a few seconds. Each one is an ordinary file.' },
      { ask: 'Where do a million phones get the same file?', words: 'cdn|edge|cache|near', why: 'From a CDN. The stadium sends each piece only once.' },
      { ask: 'What is there for a slow line?', words: 'size|quality|bitrate|resolution', why: 'Every piece exists in several sizes.' },
      { ask: 'Who chooses the size?', words: 'loader|in time|player|best size', why: 'The page itself, anew for each piece. Only the page knows its line.' },
      { ask: 'What does one see in a tunnel?', words: 'store|buffer|ready|seconds', why: 'What is in store. And after that, small pieces.' },
      { ask: 'How does the score come to the page?', words: 'score|sse|websocket|poll', why: 'On a way of its own, as a very small message. Or inside the pieces.' },
      { ask: 'Why does the score not tell the end of the film?', words: 'second|time|waits|sync', why: 'It carries the second of the match, and waits for the picture.' },
      { ask: 'How do you learn that the picture stands still for somebody?', words: 'numbers|metrics|monitor|measure|report', why: 'The page reports it. The servers are fine, even if nobody can see anything.' },
    ],
  },
  questions: [
    {
      level: 'Core',
      q: 'Why does a live video come in many small files, and not as one long stream?',
      a: 'Small files are ordinary HTTP. So they can be copied by a CDN, and a million people can get them from a place near them, without my servers noticing it. The page can change its mind after each file: if the line gets slow, it takes the next one in a smaller size, and the video goes on without a gap. A lost file can simply be loaded again. And somebody who comes late begins with the newest files. The price is a delay, because a piece can only be sent when it is finished.',
    },
    {
      level: 'Senior',
      q: 'How does a video player decide which quality to load next?',
      a: 'It has two sources. The first one is the line: how many bits have arrived in how much time for the last pieces. I take a careful value, for example the slowest of the last few or a low average, and leave a reserve, because the future can be worse. The second one is the store: with a full store I can take a risk, and with an empty one I take something small, whatever the line says. Then I add some rules for people, not for bits. Going up happens slowly, so that the picture does not jump all the time. Going down happens at once. There is no use in more lines than the player has on the screen. And somebody who has chosen a quality by hand is right. I would measure the result with three numbers: how long the picture stood still, how sharp it was on average, and how often it changed.',
    },
    {
      level: 'Senior',
      q: 'Your live stream is 30 seconds behind the stadium. Where do these seconds come from, and how do you get rid of them?',
      a: 'They add up. The camera and the encoder need a moment. Then a piece can only be sent when it is complete, so a piece of six seconds costs six seconds. And the player keeps some pieces in store. The standard for HLS recommends starting at least three pieces before the end, and with six seconds each that alone is 18. So the length of the pieces is the largest lever: with two seconds, everything shrinks. The next step is to send parts of a piece while it is still being written, which is what the low-latency versions of HLS and DASH do. If somebody has fallen behind, the player can run a few percent faster until it has caught up. Each of these steps makes the store smaller, so the picture stands still more often. For a talk with questions, I need three seconds. For a match, it is often enough if nobody hears the result first.',
    },
    {
      level: 'Senior',
      q: 'The score of a match has to reach a million pages. Which technique do you choose?',
      a: 'I first look at the data: everybody gets the same message, it is tiny, and it changes a few times in a minute. That is perfect for a CDN. The page asks every two seconds for one small file, the CDN answers, and my server sees one request for each place of the CDN. Open connections, with SSE or WebSockets, would be faster by a second or so, but then I have to hold a million lines, and all of them come back at once after a problem. I would take them if each person got something different, or if a second really mattered. Next to a video, it does not, because the score has to wait for the picture anyway. So there is a third way: the score travels inside the pieces, and is in time by itself. In all cases, the message carries the second of the match to which it belongs.',
    },
    {
      level: 'Senior',
      q: 'During a six, thousands of hearts fly over the video, and on cheaper phones everything begins to jerk. What do you do?',
      a: 'First I record it and look at what the main thread does. If each heart is an element, the browser has to calculate styles, layers and positions for thousands of them, in every single frame. Then I would draw them on one canvas, because for the browser that is a single element, however many hearts are on it. If the calculation itself is heavy, I move it to a worker, and with an OffscreenCanvas the worker can also draw. So a busy page cannot disturb the hearts, and the hearts cannot disturb the page. But the cheapest heart is the one that is never drawn. Nobody can count to 5,000. I would show at most a hundred and add a number, and I would turn the animation off for people who have asked for less motion. A canvas is empty for a screen reader, so the number also stands there as text.',
    },
    {
      level: 'Advanced',
      q: 'Before the last ball, a message goes out: “6 runs needed”. Within one minute, five times as many people open the page. The video servers are fine, but nobody can get in. What has happened, and how do you prepare for the next match?',
      a: 'The video is made for this, because every file is the same for everybody. What breaks is everything that is different for each person and happens at the start: signing in, checking the subscription, the personal start page, the licence for the video, the first line to the chat. So I draw the way from the tap on the message to the first picture, and look at each request: can the CDN answer it? Can it happen later? Can it fail without anybody noticing? The page itself becomes static. The subscription is a signed token that is checked without a database. Recommendations, the chat and the ads come after the first picture, and if they do not come, the match runs anyway. For a real emergency, there is a switch that turns all of that off, and it has been tested. The message goes out in waves over a minute, since I am the one who causes the crowd. All repeated tries wait for a random and growing time, or the crowd returns with every failure. Then I play the evening in advance with pretend visitors, five times as many as expected. And on the day itself I look at one number: how many people see a picture within three seconds after the tap.',
    },
  ],
  call: 'the live page of a cricket league. A million people watch the last over at the same time. Yesterday, the picture stood still for many people on the train. For others, the score said “SIX” while the bowler was still running',
  videos: ['99vbs7RZZTo', 'zZsxBNJt1Os'],
} satisfies DesignBrief
