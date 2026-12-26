# How news reaches a page

On the web, the browser asks and the server answers. News turns that around: the server knows something, and nobody has asked. There are four ways to deal with it. Which one is right depends on how late the news may be, and on who else wants to speak.

## What goes wrong

A railway shows on which platform a train leaves. The page asks every ten seconds. Then platform 4 becomes platform 9, two minutes before the train leaves. A family sees it ten seconds later and misses the train.

“So we ask every second”, says the team. On the evening before the holidays, 100,000 people have the page open. The servers answer 100,000 times in every second, and nearly always they say: nothing new.

## The idea: who may begin to speak?

[picture]

| Way | How it works | The page gets it |
| --- | --- | --- |
| **Polling** | The page asks every few seconds | At the next question |
| **Long polling** | The page asks, and the server only answers when it has something | At once, and then it has to ask again |
| **SSE**, server-sent events | The page asks once, and the answer never ends | At once |
| **WebSocket** | A line on which both sides may speak at any time | At once |

## How it works: an answer that never ends

```js
const news = new EventSource('/platforms')
news.onmessage = (event) => show(JSON.parse(event.data))
```

The server keeps the answer open and writes into it:

```text
id: 7
data: {"train":"12951","platform":9}
```

If the line breaks, the browser connects again by itself. It also tells your server the last `id` that it has seen, in the header `Last-Event-ID`. What you do with this number is your job: look up what came after number 7, and send it first.

With HTTP/1.1, a browser opens only six lines to one domain, for all tabs together. So six open tabs are enough, and the seventh waits for ever. With HTTP/2, that is no problem any more.

## How it works: a line for both

```js
const line = new WebSocket('wss://example.com/chat')
line.onmessage = (event) => show(JSON.parse(event.data))
line.send(JSON.stringify({ type: 'typing' }))
```

Here you build more yourself:

- **Coming back.** The line does not connect again by itself. Wait a little longer after each failure, and add some chance. Otherwise all people come back in the same second after a release.
- **Noticing that it is dead.** After a tunnel, a line can look open for a long time. So the server says something small every few seconds. If two of these are missing, close the line and open a new one.
- **Too much at once.** Messages come as quickly as the server sends them, also if your page cannot keep up. Collect them, and draw once for each picture.

## How it works: what was said in the tunnel

This is the part that most people forget. An open line only brings what is said now. What is said while it is broken is gone.

So each piece of news gets a number. After a gap, the page asks: what came after number 7? If that is too much, it loads the whole state again.

Polling does not have this problem, because each answer is the whole state. That is worth a lot. If something may be half a minute late, polling is not a bad solution. It is the simple one.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| Something that may be a minute late, such as the weather | Polling, and none while nobody looks at the tab | It is late |
| News in one direction: platforms, scores, the answer of an AI | SSE | A server that holds one line for each person |
| Both speak all the time: a chat, a game, a shared document | WebSocket | Coming back, gaps and dead lines are your job |
| Somebody whose page is closed | A push message | Their permission, so ask only when it makes sense |

## Words to know

- **Heartbeat:** a small message that only says: I am still here.
- **Backoff:** wait longer after each failure. **Jitter** is the bit of chance in it.
- **Backpressure:** whoever receives can say: slower. A WebSocket in the browser cannot do that.
- **Fan-out:** one piece of news goes to very many people.

## Say it in one minute

“First I ask how late it may be, and whether both sides speak. If a minute is fine, I poll, and stop while the tab is hidden. If news only comes from the server, I take server-sent events: it is plain HTTP, and the browser connects again by itself. For a chat or a shared document I take a WebSocket, and then I have to build coming back, heartbeats and limits. In both cases, each message has a number, so that after a gap the page can ask for what it has missed. And after a release, not all of them may come back in the same second.”
