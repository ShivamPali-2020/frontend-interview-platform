# The app in the tunnel

The train drives into a tunnel, and the app turns into a white page. Two minutes later everything is fine again, so nobody complains. But for some people, the tunnel is eight hours long, and their work happens inside of it.

## The call

An organisation that vaccinates children calls you. “Our health workers go from village to village with a tablet. Most villages have no network. Yesterday somebody vaccinated 41 children, and in the evening only 26 of them were in our system. The tablet had said “Saved” for each of them. Can you build this in a way that we can trust?”

The word “trust” is the design. **“Saved” must be true at the moment when somebody reads it.**

## Ask: how long is the tunnel?

| You ask | They say | So |
| --- | --- | --- |
| What must never happen? | A child gets a vaccine twice, because the record is gone | “Saved” has to mean that it survives everything |
| How long is somebody without a network? | A whole day, sometimes two | All of the work has to be possible on the tablet |
| What do they need out there? | The children of their villages, about 800 | Load them in the morning, and keep them on the disk |
| Who else changes these children? | The clinic, when parents call | There will be two versions of one child |
| What if a tablet is stolen? | Silence | As little data as possible, and not for ever |
| Which devices? | Our own tablets, with Chrome | We may use what Chrome can do, but not depend on it |

## Count: is it large, or old?

- **800 children** with half a kilobyte each are 400 kB. A photo is larger.
- **A day** brings about 40 records. That is nothing.
- **The time** is the large number. A change can be eight hours old when it arrives. In these eight hours, the clinic goes on working with the same children.

So the difficult part is not the space on the disk. It is that **two places tell a different story**, and both of them are right.

## Draw: the big picture

[picture]

- **Service worker.** A script beside the page. Requests of the page go through it.
- **Files of the app.** The page, its code and its pictures, on the tablet.
- **Screen.** It only talks to the tablet, never to the network.
- **Children (disk).** Everything that the screen shows.
- **Queue (disk).** What has changed, and what the server does not know yet.
- **Sync.** Sends the queue, and brings back what is new.
- **Records service.** Compares versions, and saves.

Draw a line between the left and the right side. Everything on the left works in a village.

## Follow: one vaccination in the forest

1. The worker opens the app. The service worker answers with the files on the tablet. No network is needed.
2. The screen reads the child from the disk.
3. “Save”. The child and the entry in the queue are written **together, or not at all**. Only then the screen says “Saved on the tablet”.
4. In the evening, there is a network. The sync sends every change, and says which version of the child it was made for.
5. The service compares. If this is still the newest version, it saves, and gives the child the next number.
6. The sync takes the change out of the queue. The screen says “On the server”.

```http
PATCH /children/7
If-Match: "12"
Idempotency-Key: 5f0c-a81e

{ "weight": "11.2" }
```

If somebody was faster, the server answers `412 Precondition Failed`, and saves nothing. The key is an id of the change. If only the answer gets lost, the tablet sends the same change again, and the server recognises it.

## Dig: the app itself has to be there

Safe data does not help if the app does not open. A normal web page comes from the network, so after a restart in the forest there is only a dinosaur.

```js
// sw.js: the page always comes from the tablet, if it is there
addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(caches.match('/index.html').then((page) => page ?? fetch(event.request)))
})
```

This gives you speed, too, but it has a price: **people can stay on an old version for weeks.** A new service worker waits until all pages with the old one are closed. So show a small “A new version is ready”, and let people choose the moment. And your server has to understand the old version for a while.

## Dig: where is “Saved”?

| | Survives a restart | Good for |
| --- | --- | --- |
| A variable, React state | No | What you can lose |
| `localStorage` | Yes | Small settings. 5 MiB of text, it blocks the page, and a service worker cannot read it |
| IndexedDB | Yes | Records and queues. It has transactions |
| Cache API | Yes | Files and answers of the network |

IndexedDB is the right place. But the browser may delete it when the disk is full, unless you ask with `navigator.storage.persist()`. Safari also deletes the data of sites that nobody has used for seven days. So the tablet is a good place for a day, and a bad place for a year.

## Dig: two versions of one child

At half past ten, the clinic writes down a new phone number. At eleven, the tablet notes the weight. The tablet does not know about the phone number, and in the evening it sends what it has.

```js run
const before = { weight: '10.8', phone: '555 0142' }
const clinic = { ...before, phone: '555 0199', at: 10.5 }
// The clock of the tablet is one hour behind. Repair it, and look again.
const tablet = { ...before, weight: '11.2', at: 11 - 1 }

const rules = {
  'The last to arrive wins': tablet,
  'The later time wins': tablet.at > clinic.at ? tablet : clinic,
}
document.querySelector('#root').innerHTML = Object.entries(rules).map(([rule, { weight, phone }]) => `
  <h3>${rule}</h3>
  <p>${weight} kg ${weight === '11.2' ? '✓' : '(the new weight is gone)'}</p>
  <p>${phone} ${phone === '555 0199' ? '✓' : '(the new phone number is gone)'}</p>`).join('')
```

Each rule loses something, and nobody gets an error. The mistake is to treat a child as one large value. Look at **what has changed** instead:

- **Different fields.** Both changes stay. That is almost every case.
- **The same field, the same value.** Nothing to do.
- **The same field, two values.** No rule can know who is right. Keep both, and ask a person.

For this, the tablet has to remember the version from which it started. And it never needs a clock.

## Dig: when do you send?

The browser tells you when it is “online”. Switch off your network for a moment, and look:

```js run
const root = document.querySelector('#root')
const show = () => { root.innerHTML = `<p>The browser says: <b>${navigator.onLine ? 'online' : 'offline'}</b></p>` }
addEventListener('online', show)
addEventListener('offline', show)
show()
```

“Offline” is true. “Online” only means that there is some connection. The router in the clinic can be there without any internet behind it. So take it as a hint, and let your own request be the test: after every change, when the app opens, and when the browser reports a network. If it fails, wait a little longer each time.

Chrome can also send when the page is closed already. This is called Background Sync. Safari and Firefox do not have it, so it is an extra, and not the plan.

## Break: what can go wrong

- **The login has ended during the day.** The first request in the evening is refused. Ask for the password, and keep the queue. A login must never cost somebody a day of work.
- **The server does not like a change.** “112 kg” will never be accepted. Take it out of the line and show it to the worker, or it blocks all the others.
- **The tablet is stolen.** It contains names of children. Keep only the villages of this week, delete what has been sent, and lock the app.
- **The app is open twice.** Two tabs send the same queue. Let only one of them do it, for example with `navigator.locks`.
- **Nobody notices a silent tablet.** Let each one report how old its oldest change is. Two days are normal. Six are an alarm.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| Everything for the day is on the tablet | Names of children on a device that can be stolen | the villages had a network |
| “Saved” means “on the tablet” | The clinic sees it only in the evening | somebody had to react at once |
| A person decides about the same field | Somebody has to answer questions | each record had only one author |
| A service worker keeps the app | New versions arrive late | nobody ever opened it without a network |

## Words to know

- **Offline first:** the screen works with the device, and the network is a visitor.
- **Service worker:** a script between the page and the network. It can answer instead of the server.
- **Sync queue:** changes that wait for the server, in their order.
- **Version:** a number that grows with every change. It shows whether somebody was faster.
- **Conflict:** two changes that started from the same version.
- **Last write wins:** the simplest rule. It throws something away without telling anybody.
- **Eviction:** the browser deletes stored data to get space.

## Say it in one minute

“The network is a visitor, so the screen works only with the tablet. A service worker delivers the app itself, and the children are in IndexedDB. “Save” writes the child and an entry in the queue in one transaction, and only then the screen says “Saved on the tablet”. When there is a network, the sync sends each change with the version it was made for. The server refuses if somebody was faster. Then changes of different fields are put together, and for the same field a person decides, because clocks can be wrong. Every change has an id, so it can be sent twice. A refused change is shown to the worker and does not block the others. The price is personal data on a tablet, so I keep little, delete it after it was sent, and watch how old the oldest change is.”
