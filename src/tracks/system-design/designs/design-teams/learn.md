# Twelve teams, one page

All designs until now were about data, networks and time. This one is about people. When many teams build one page, the code is rarely the problem. The waiting is.

## The call

Somebody from a large online shop calls you. “Last Tuesday, the team for the offers changed a price tag. For forty minutes, nobody in the whole shop could buy anything. Since then, all twelve teams have to sign every release. Now a new button takes three weeks! Both are terrible. What do we do?”

Here, two wishes pull in different directions. The teams want to be **free**, and the shop wants to be **safe**.

## Ask: who may break what?

| You ask | They say | So |
| --- | --- | --- |
| Which parts must never be missing? | Search, cart and payment | All others may have a hole for a while |
| How often do the teams want to release? | Every day. Today it is once in three weeks | Nobody can wait for eleven others |
| Who finds out that something is broken? | Our customers, on the telephone | The page itself has to tell you, and which team it was |
| Does everything have to look the same? | Yes. We already have four kinds of blue buttons | One shared set of parts to build with |
| In which countries do you sell? | India, Egypt, Germany. 14 languages | Texts, numbers and directions do not belong in the code |
| Does everybody see the same? | No. Sellers see more than buyers | The server decides about rights, not the page |

## Count: why do large releases break?

- **One change.** Say, one of ten is broken. Then a release with one change is fine in 90 of 100 cases.
- **24 changes together.** All of them have to be fine: 0.9 × 0.9 × 0.9 … 24 times. That is 0.08. The release is fine in **8 of 100** cases.
- **Twelve copies of React.** React with `react-dom` weighs 67 kB, zipped. If each team brings its own, that makes 804 kB before anybody sees a price.
- **14 languages.** 3,000 texts of 40 letters are 120 kB. All languages together are 1.7 MB. So load only one.

So a release does not become safer because more people sign it. **It becomes safer when it is small.**

## Draw: the big picture

[picture]

- **12 teams.** Each one builds and tests its own part.
- **CDN.** Keeps the files of all versions, also the old ones.
- **List of versions.** A tiny file. It says which version is live, and for how many people.
- **Frame.** The page itself. It has no features. It only gives each part a place.
- **12 parts.** Search, offers, cart and so on. Each one stands behind a wall.
- **Design system.** Buttons, colours and spaces for everybody.
- **Error watch.** Hears about every mistake, with the name of the team.

## Follow: one new price tag

1. The team for the offers builds version 8, and uploads it. Nobody sees it yet.
2. It changes the list: version 8 for 5 of 100 people.
3. Somebody opens the shop. The frame loads the list, and finds out that this person belongs to the five.
4. It loads all parts at once. Each one appears as soon as it is there.
5. Version 8 cannot find a price, and breaks. The wall holds. In its place comes version 7.
6. The page reports: “offers, version 8, broken”.
7. After some minutes, there are 20 such reports. The error watch changes the list back to version 7. No meeting, and no phone call at night.

```json
{
  "offers": { "version": "8", "share": 0.05, "stable": "7" },
  "cart":   { "version": "5", "share": 1,    "stable": "4" }
}
```

To go back means to change one number. That works only because the old files are still there.

## Dig: one build, or twelve?

| The parts come together | Good | The price |
| --- | --- | --- |
| In one project, with one build | Simple, fast, and mistakes show up early | All wait for all |
| As packages, with one build | Clear borders | A new version needs a release of the shop |
| In the browser, while it runs | Each team is free | Some mistakes show up only there. Shared things need rules |
| In frames (`<iframe>`) | The strongest wall | Heavy, and hard to fit into one page |

The third way is called **micro frontends**. Many people choose it too early. Two teams with one build and small releases every day are faster than any of this. Take the third way when the **waiting** has become more expensive than the rules.

Also then, one thing has to be the same for everybody: React. Two copies in one tree do not work together, and twelve are a waste.

## Dig: a wall around each part

React has a rule that surprises people: if a component throws while it renders, and nobody catches it, React removes the **whole page**.

An **error boundary** is a wall. What breaks behind it stays behind it. But a wall does not see everything:

- A part that **does not arrive**, or only after a minute, breaks nothing. It is just not there.
- A mistake in a **click** or a timer does not remove anything. Nobody notices it, unless you report it.
- An **endless loop** stops the whole page. Against that, only a frame or a worker helps.

And what stands in the hole? Without offers, nobody misses anything. Without a cart, people need at least a link. In the lab, you build a frame that survives all of this.

## Dig: small steps

At first, only a few people get a new version. But which ones? Try this example, and press “Reload” a few times.

```js run
const people = Array.from({ length: 100 }, () => Math.random().toString(36).slice(2))
const numberOf = (id) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 1000, 7) / 1000

// Everybody throws a coin, again and again.
const isNew = (id, share) => Math.random() < share
// Everybody has a number that never changes. Try this line instead.
// const isNew = (id, share) => numberOf(id) < share

document.querySelector('#root').innerHTML = `
  <label>New version for <input type="range" value="20"> <b></b></label> <button>Reload</button>
  <p id="dots" style="font-size: 26px; line-height: 1; max-width: 460px"></p><p id="news"></p>`
const range = document.querySelector('input')
let before = []

function show() {
  const now = people.map((id) => isNew(id, range.value / 100))
  const lost = now.filter((isNew, i) => before[i] && !isNew).length
  document.querySelector('b').textContent = `${range.value} %`
  document.querySelector('#dots').innerHTML = now.map((isNew) => `<span style="color: ${isNew ? 'crimson' : 'silver'}">●</span>`).join(' ')
  document.querySelector('#news').textContent = `${lost} people had the new version a moment ago, and now they have the old one again.`
  before = now
}
range.oninput = document.querySelector('button').onclick = show
show()
```

With a fixed number for each person, everybody keeps their version. And if you go from 5 to 25 percent, the first five stay in.

Then you wait, and compare. Not with zero, because there are always some errors. Compare the new group with the old one, in the same hour. And do not only count errors. A button that does nothing throws no error at all. **Count how many people buy something.**

## Dig: one shop, one look

Twelve teams, twelve ideas of a button. A **design system** is a set of components, colours and spaces that belongs to nobody, and is used by all. It needs two rules:

- Something moves in when three teams need it. Not before.
- An update has to be cheap. Small steps, a note for each change, and a date when the old version ends. Otherwise, you soon have five versions of the button again.

## Dig: 14 languages, and who may do what

Texts are the easy part. Numbers, dates and directions are different, too, and the browser knows most of them.

```js run
const languages = { 'en-IN': 'English', 'hi-IN': 'हिन्दी', 'de-DE': 'Deutsch', 'ar-EG': 'العربية' }
document.querySelector('#root').innerHTML = `
  <p>${Object.entries(languages).map(([code, name]) => `<button lang="${code}">${name}</button>`).join(' ')}</p>
  <article></article>`

function show(language) {
  const price = new Intl.NumberFormat(language, { style: 'currency', currency: 'INR' }).format(123456.5)
  const day = new Intl.DateTimeFormat(language, { dateStyle: 'full' }).format(new Date(2026, 9, 20))
  const later = new Intl.RelativeTimeFormat(language).format(3, 'day')
  const page = document.querySelector('article')
  page.lang = language
  page.dir = language.startsWith('ar') ? 'rtl' : 'ltr'
  page.innerHTML = `<h2>${price}</h2><p>${day}</p><p>${later}</p>`
}
document.querySelectorAll('button').forEach((button) => { button.onclick = () => show(button.lang) })
show('en-IN')
```

For the layout, this means: no fixed widths, because German words are long. And `margin-inline-start` instead of `margin-left`, so that Arabic turns the page around by itself.

**Rights** are simpler. The page hides a button because it is useless for this person. That is politeness, not safety. Anybody can call your server without your page, so the server checks each request.

## Break: what can go wrong

- **Two parts are fine alone, and broken together.** The new cart expects a message that the old offers do not send. So a message between parts is a contract: it has a version, and a test.
- **The list is broken.** Now everything depends on one small file. Keep the last one that worked, in the browser too.
- **Somebody has an old tab.** For three days. The old files have to stay for a while, and the page should hear when a version is stopped.
- **The page gets heavier by 5 kB every week,** and nobody did it. So each team has a limit, and the build says no.
- **An error belongs to nobody.** So every report carries the name of a team.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| Each team releases alone | Nobody ever tests exactly the page that people see | there were only two or three teams |
| One React for all | A new version of it is a project for everybody | the parts never stood on the same page |
| At first 5 of 100 people | A change needs some hours until all have it | it were a repair that cannot wait |
| Walls with an old version behind them | More files, and a second download on a bad day | a hole did not bother anybody |

## Words to know

- **Micro frontend:** a part of a page that a team builds and releases alone.
- **Error boundary:** a wall in React. It catches what breaks while rendering.
- **Canary release:** a new version for a few people first.
- **Rollback:** going back to the version before.
- **Feature flag:** a switch that turns something on without a new release.
- **Design system:** shared components, colours and rules.
- **Performance budget:** a limit for the weight or the time of a page.
- **i18n:** internationalisation. Between “i” and “n” stand 18 letters.

## Say it in one minute

“The problem is that all teams wait for each other, and that one mistake hits everybody. So each team builds and uploads its own part. A small list says which version is live. The page is only a frame: it loads the list, then the parts, and puts a wall around each one. If a part is missing, late or broken, its last good version comes, or a short message, and the rest works. A new version is for 5 of 100 people first, always the same ones. We compare errors and purchases, and a machine takes the version back by changing one number. All parts share one React and one design system, and the server decides about rights. The price: nobody tests exactly the combination that people see. With two or three teams, I would keep one build, and release smaller and more often.”
