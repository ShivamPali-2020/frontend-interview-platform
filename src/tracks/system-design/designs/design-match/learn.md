# The match a million people watch

The last ball of the evening. A million people look at the same picture, in a kitchen, in a park, in a train. Each of them has another line, and all of them want to see it now. This design is about sending very much to very many people. And about the most annoying sound in sport: neighbours who cheer before you.

## The call

The head of a cricket league calls you. “Yesterday, we had a million people in the last over. For many of them, the picture stood still. For others, the score said SIX, and the bowler was still running! We have enough servers. So what is wrong?”

Two things. The picture is **too heavy** for some lines. And the picture and the score come on **two different ways**, and one of them is faster.

## Ask: what hurts more?

| You ask | They say | So |
| --- | --- | --- |
| Sharp, or never standing still? | It must not stand still. Never in the last over! | The size of the picture has to change with the line |
| How far behind the stadium may it be? | Some seconds. But nobody should hear it from the neighbours | Short pieces, and a small store |
| How many people at once? | A million. In the last over, more | Every file has to be the same for everybody |
| Where do they watch? | Half of them on the phone, on the way home | Tunnels, slow lines, expensive data |
| What else is on the page? | The score, a chart, and hearts when somebody hits a six | They must not disturb the video |

## Count: a million times three megabits

- **One person.** A picture with 720 lines needs about 3 Mbit in a second.
- **A million people.** That is 3,000,000 Mbit in a second. A server with a very fast line of 10,000 Mbit could serve 3,300 of them. You would need 300 servers, only for the video, and only for one evening.
- **One evening.** 3.5 hours at 3 Mbit a second are 4.7 GB. On a phone, that is a lot of money. So people have to be able to choose a smaller picture.
- **The score.** 100 bytes for each ball. Nothing at all.

So the video is a problem of **weight**, and the score is a problem of **time**. They need different answers.

## Draw: the big picture

[picture]

- **Cutter.** Cuts the endless picture into pieces of a few seconds, and makes each one in several sizes.
- **CDN.** Copies of these files, in many cities.
- **Loader.** A part of your page. It decides which piece comes next, and in which size.
- **Store.** Some seconds that are loaded, and not played yet.
- **Picture.** The `<video>` element. It only plays what is there.
- **Score.** Small messages on a way of their own.

## Follow: one ball

1. The camera sees the ball. The cutter waits until its piece is full, for example two seconds.
2. It writes six files: the same two seconds in six sizes. A small text file, the **list**, now contains one more line.
3. The page loads the list again and again. There it finds the new piece.
4. The loader looks at its store and at the last downloads. It takes the size with 720 lines.
5. The CDN near you has the file already, because somebody else has asked for it.
6. The piece goes into the store. Some seconds later, you see the ball.
7. Meanwhile, the score has been on your phone for a long time. It says “second 44”. The page waits until the picture is there, too.

```http
GET /live/list.m3u8          the list, new every two seconds
GET /live/720/piece-3021.m4s a piece, and it never changes again

{ "at": 6044, "runs": 6, "score": "Pune 156" }
```

A piece never changes, so everybody may keep it as long as they want. Only the list has to be fresh.

## Dig: one piece, six sizes

Apple recommends sizes for such pieces. Here are some of them:

| Lines | Mbit for each second |
| --- | --- |
| 234 | 0.145 |
| 432 | 1.1 |
| 720 | 3 |
| 1080 | 6 |

The largest one is 40 times as heavy as the smallest one. So there is something for almost every line, also in a tunnel.

The server cannot know which one you need. It does not see your tunnel. **Only your page knows**, because it sees how long the last piece has taken. So the page chooses, and it chooses anew for each piece. This is called **adaptive streaming**.

What makes a good choice? Go through the tunnel in the simulator. Later, you build it yourself.

## Dig: how far behind?

Every step costs seconds:

- **The piece has to be finished.** With pieces of six seconds, the first moment of a piece is six seconds old before anybody can load it.
- **The store.** The standard for HLS says: begin at least three pieces before the end. With six seconds each, that makes 18.
- **Standing still.** Each stop pushes you further behind, unless the player jumps, or runs a little faster.

Shorter pieces help twice. They are ready earlier, and three of them are not much. But they need more requests, and a small store does not carry you through a tunnel. There is no best value. **There is only a value that fits your match.**

## Dig: the score

A million people get the same tiny message. There are three ways:

- **An open line for everybody.** The fastest one. But a million open lines are a lot of work, and after a problem, all of them come back at once.
- **A small file on the CDN.** Each page asks for it every two seconds. Your server hardly notices.
- **Inside the video.** The pieces can carry little notes. Then the score arrives together with its picture.

Which one is best? Look at your own table: the score has to wait for the picture anyway. So the fastest way has no advantage here. Take the simple file, and write into each message **to which second it belongs**.

## Dig: hearts and heavy work

Somebody hits a six, and thousands of people tap on a heart. If each heart is an element of the page, the browser has to look after thousands of elements, sixty times in a second. A **canvas** is one single element, and you paint on it whatever you want.

```js run
document.querySelector('#root').innerHTML = '<canvas width="640" height="200" style="width: 100%"></canvas><p id="work"></p>'
const pen = document.querySelector('canvas').getContext('2d')
// Try 5,000, too.
const hearts = Array.from({ length: 300 }, () => ({ x: Math.random() * 640, y: Math.random() * 200, speed: 0.4 + Math.random() * 2 }))
pen.font = '18px sans-serif'
pen.fillStyle = 'crimson'

let frames = 0
function draw() {
  const start = performance.now()
  pen.clearRect(0, 0, 640, 200)
  for (const heart of hearts) {
    heart.y = heart.y < -10 ? 210 : heart.y - heart.speed
    pen.fillText('♥', heart.x + Math.sin(heart.y / 20) * 8, heart.y)
  }
  if (frames++ % 30 === 0) document.querySelector('#work').textContent = `${hearts.length} hearts, ${(performance.now() - start).toFixed(1)} ms of work for one frame`
  requestAnimationFrame(draw)
}
draw()
```

You have 16.7 ms for each frame. The canvas also has a price: it is empty for a screen reader, and you have to find out yourself which heart somebody has tapped.

The second problem is heavy **work**, such as a prediction of the result. JavaScript does one thing at a time. While it calculates, nothing else moves. A **worker** calculates next door.

```js run
document.querySelector('#root').innerHTML = `
  <p id="bat" style="font-size: 40px">🏏</p>
  <button id="here">Calculate here</button> <button id="there">Calculate in a worker</button> <p id="result"></p>`
const show = (text) => { document.querySelector('#result').textContent = text }

function roll(time) {
  document.querySelector('#bat').style.transform = `translateX(${120 + Math.sin(time / 400) * 110}px)`
  requestAnimationFrame(roll)
}
requestAnimationFrame(roll)

// The same heavy work, once as a function of this page, and once as a file for a worker.
const work = `
  const end = Date.now() + 1500
  while (Date.now() < end) { /* predict */ }`

document.querySelector('#here').onclick = () => {
  new Function(work)()
  show('Pune wins. Did the bat move?')
}
document.querySelector('#there').onclick = () => {
  show('calculating …')
  const file = new Blob([work, '; postMessage("Pune wins. And now?")'])
  const worker = new Worker(URL.createObjectURL(file))
  worker.onmessage = ({ data }) => { show(data); worker.terminate() }
}
```

A worker cannot touch the page. It only sends messages. But a canvas can be handed over to it, as an `OffscreenCanvas`. Then even the drawing happens next door.

## Break: what can go wrong

- **A tunnel, just after a large piece was asked for.** The large piece blocks the line. Cancel it, and ask for a small one.
- **The message “6 runs needed”.** Five times as many people come within a minute. The video is fine, because all files are the same. The sign-in is not. Let the video start without anything that is different for each person.
- **Everybody loads the new list in the same moment.** The CDN has to ask your server only once, and all others wait for that answer.
- **The picture stands still, and nobody tells you.** Your servers are fine. So the page has to report how often and how long it stood still.
- **Sound.** Browsers do not let a video with sound start by itself. Without sound, it may.
- **People who cannot hear, or cannot see.** Captions belong to the pieces, and the score is text, not a part of the picture.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| Pieces of two seconds | More requests than with six | it were a film. There, nobody is ahead of you |
| Ten seconds in store | You are behind the stadium | people talked to each other, as in a call |
| The page chooses the size | Every page decides alone, and all of them can take the largest one | the line of the CDN were full |
| The score waits | It is on the phone, and you hide it | there were no picture next to it |

## Words to know

- **Segment:** one piece of the video, a few seconds long.
- **Playlist** or **manifest:** the list of the pieces, and of their sizes.
- **Bitrate:** how much one second of video weighs.
- **Adaptive streaming:** the page chooses the size for each piece.
- **Buffer:** what is loaded, and not played yet.
- **Latency:** how far you are behind the stadium.
- **HLS** and **DASH:** two standards for lists and pieces.
- **Worker:** JavaScript that runs next to the page.

## Say it in one minute

“A million people need the same picture, so I make files out of it, and a CDN copies them. The picture is cut into pieces of two seconds, and each one exists in six sizes. The page looks at how long the last pieces have taken and at its store. Then it chooses the best size that is there in time. So in a tunnel, the picture gets blurred, but it does not stop. The length of the pieces and the store decide how far people are behind the stadium, and that is a trade: less delay, more stops. The score is tiny and the same for everybody, so it is a small file on the CDN. It carries the second to which it belongs, and waits for the picture. Hearts are drawn on a canvas, and heavy work runs in a worker. And the page reports when a picture stood still, because my servers cannot see that.”
