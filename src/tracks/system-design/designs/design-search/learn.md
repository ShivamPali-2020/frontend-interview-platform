# The search box that thinks ahead

A few letters, and the right thing is already there. It is a small box, but almost every idea of a large frontend meets in it: requirements, caches, a slow network, and answers that overtake each other. That makes it a good first design.

## The call

An online pharmacy calls you. “People type the name of a medicine on their phones, and the list is slow. Sometimes it even belongs to another word. Last week, somebody tapped on it and ordered the wrong medicine. Can you design this for us?”

In an interview, you hear less than that: “Design an autocomplete.” The rest is waiting for your questions.

So the first skill is to make a small sentence larger. We go the same way in every design: **ask, count, draw, follow, dig, break, close**.

## Ask: what must it do, and what must never happen?

Do not draw yet. Every answer that you get now removes a hundred wrong designs.

| You ask | They say | So |
| --- | --- | --- |
| What do people search for? | 40,000 medicines, by name | It may be too much for a phone. Count it |
| What must never happen? | Somebody orders the wrong one | The list must always belong to the letters |
| Which devices? | Mostly cheap phones, on mobile networks | Answers take long, and arrive in any order |
| When is it fast enough? | The first list within half a second | You have to save time somewhere |
| Is the list personal? | Not in the first version | One answer can serve many people |

The second question is the most useful one. Requirements say what a product does. **What must never happen** says where the hard part is.

## Count: is it large, or often?

You do not need exact numbers. You need to know which number is the problem.

- **The catalogue:** 40,000 names with 25 letters each are 1 MB. Every visitor would pay for it, also those who never search. So a server searches, and not the phone.
- **One answer:** eight names are less than 1 kB. The size does not matter at all.
- **The requests:** 20,000 searches in the busiest hour, with 11 letters each. If you ask after every letter, that is 220,000 requests in an hour, or about 60 in a second.

An answer is tiny, and the way to the server and back is long. So this design is about **trips**: fewer of them, shorter ones, and in the right order.

## Draw: the big picture

[picture]

- **Field and list.** What people see and touch.
- **Suggestion client.** A small piece of code between the field and the network. It decides whether a question has to travel.
- **Kept answers.** The memory of the page.
- **CDN.** Copies of answers on servers close to the people.
- **Search service.** It finds the names.
- **Catalogue.** All medicines. The pharmacy changes it.

Six boxes are enough. Each of them has one job, and you can say it in one sentence. If you cannot, the box is not finished.

## Follow: one letter through the boxes

Now follow one letter. It shows whether the drawing works, and it leads you to the data and the API.

1. Somebody types the “r” of “par”. The field shows it at once. It never waits for anything.
2. The client looks into the kept answers. If “par” is there, the list appears in the same moment.
3. If not, it waits for a short pause, and then asks: `GET /suggest?q=par`.
4. The CDN looks for a copy. Many people begin with the same letters, so often there is one.
5. Otherwise the search service finds the names, and the CDN keeps a copy of the answer.
6. The client compares: is there already something newer on the screen? If not, it shows the list.

```ts
// GET /suggest?q=par
type Answer = {
  q: string          // the question again, so that answers cannot be mixed up
  items: { id: string; name: string }[]
  complete: boolean  // true: there are no more matches than these
}
```

Why GET? Because browsers and CDNs can keep the answer to a GET. One header says for how long:

```http
Cache-Control: public, max-age=300, stale-while-revalidate=3600
```

For five minutes, the copy counts as fresh. For one more hour, it may still be used, while a new one is fetched in the background.

## Dig: answers in the wrong order

This is the hard part, and it has already cost the pharmacy a customer. Two requests are on their way. The first one meets a busy server, and the second one is lucky. So the older answer arrives last.

```js run
// Type "para" quickly. Every answer takes a different time.
const names = ['Pantoprazole', 'Paracetamol', 'Paraffin', 'Paroxetine', 'Penicillin']

document.querySelector('#root').innerHTML = `
  <label>Medicine <input></label>
  <h3></h3>
  <ul></ul>`
const [field, title, list] = ['input', 'h3', 'ul'].map((name) => document.querySelector(name))

function suggest(text) {
  const time = 1600 - text.length * 350
  return new Promise((done) => setTimeout(() => done(names.filter((name) => name.toLowerCase().startsWith(text))), time))
}

field.addEventListener('input', async () => {
  const text = field.value
  const found = await suggest(text)
  title.textContent = `For "${text}", but the field says "${field.value}"`
  list.innerHTML = found.map((name) => `<li>${name}</li>`).join('')
  console.log(`answer for "${text}"`)
})
```

The page shows whatever comes last. There are three rules that you can choose from:

| Rule | What it does on a slow network |
| --- | --- |
| Show every answer | The last one wins, even if it is the oldest. This is the bug |
| Only the answer to the last question | Always right. But while people type, every letter makes the answer before it worthless, and they see nothing |
| Never go back to an older question | Always right, and the list moves along while they type |

The third rule needs one number for each request:

```ts
let asked = 0
let shown = 0

async function ask(text: string) {
  const number = ++asked
  const answer = await suggest(text)
  if (number < shown) return  // a newer list is already there
  shown = number
  show(answer)
}
```

Many people answer “I would abort the old request”. That is the second rule. It is fine on a fast network. Say what it costs on a slow one.

## Dig: fewer trips

There are four ways to save a trip. They work together.

- **Pause.** Ask when no key was pressed for about 150 ms. This is called **debouncing**. A longer pause saves more, but then the list comes when the word is finished, and nobody needs it any more.
- **Keep.** Remember every answer by its question. When somebody deletes a letter, the list is there without a trip.
- **Narrow.** If the answer for “par” was complete, the one for “para” is inside of it. The phone can find it alone.
- **Share.** The first letters are the same for everybody. A CDN answers them from a place near the phone, and the search service hears only the rare questions.

Keeping has a price: a kept answer can be old. Decide how old, together with the pharmacy. A new medicine that appears five minutes late is fine. A recalled one is not.

## Break: what can go wrong

- **The service is down.** The field still works, and Enter opens the normal page of results. Suggestions are a help, never a gate.
- **Somebody cannot see the list.** The field is a **combobox**: arrow keys move through the list, and a screen reader hears each suggestion and how many there are.
- **The list slows down typing.** Show eight names, not eight hundred. The letter comes first, and the list may be a moment later.
- **The letters are private.** They stand in the address, and addresses land in log files. In a pharmacy, they say what somebody suffers from. So keep these logs short, and never next to a name.
- **Nobody notices.** Measure the time from the key to the list, and how many searches end with a tap. When the second number falls, something is broken, even if no error appears.

## Close: what you gave up

Finish with your decisions and their price. This is the part that shows experience.

| Decision | It costs | I would change it if |
| --- | --- | --- |
| A server searches, not the phone | A trip for every new question | there were only a few hundred medicines |
| Answers live for five minutes | A new medicine appears late | the list showed prices or stock |
| A pause of 150 ms | The list comes 150 ms later | almost all answers came from the CDN |
| The same list for everybody | No “ordered before” at the top | people ordered the same things every month |

## Words to know

- **Debounce:** wait until something has stopped for a moment, and only then react.
- **Race condition:** the result depends on who arrives first.
- **Cache hit:** the answer was already there, and nobody had to travel.
- **CDN:** servers in many places that keep copies close to the people.
- **Stale while revalidate:** show the old copy now, and fetch a new one in the background.
- **Combobox:** a field with a list of suggestions that also works with keys and screen readers.

## Say it in one minute

“The answers are tiny, and the trips are slow, so I save trips. The field shows every letter at once. Behind it, a small client waits for a short pause, looks into its own answers, and then asks with a GET, so that a CDN can answer the common letters. Every request has a number, and the page never goes back to an older one, because the wrong medicine is the one thing that must not happen. If the service is down, the normal search still works. The price is that a new medicine can appear five minutes late, and I would talk to the pharmacy about recalled ones.”
