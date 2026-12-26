# Shipping safely

Some day, a release will contain a mistake that no test has found. You cannot prevent that. But you can decide how many people meet it, how soon you know about it, and how quickly it is over. This lesson is about these three.

## What goes wrong

On a Friday at four, a small change goes into the checkout. All tests are green. At a quarter to five, somebody reads the first angry message. The repair is quick, but it has to be built, tested and put online. At ten past five, everything works again.

In these 70 minutes, one of four buyers could not pay. In the simulator, you can play this Friday again.

## The idea: people × time

[picture]

The mistake is always the same. How large it gets depends on two numbers: how many people have the new version, and how long it takes until it is gone.

- **Fewer people:** at first, only a few get the new version.
- **Notice it sooner:** an alarm counts errors, so that no customer has to write to you.
- **A short way back:** going back takes seconds, and not a new build.

## How it works: first a few

A **canary** is a release for a small group. If five of 100 people have the new version, and their errors look like those of the others, then 25 get it, and then everybody.

The same person has to stay in the same group. Otherwise the button is there today, and gone tomorrow. So do not roll dice with each visit. Work it out from their id:

```js run
/** The same person and the same feature always give the same number, from 0 to 99. */
function placeOf(person, feature) {
  let hash = 0
  for (const letter of `${feature}:${person}`) hash = (hash * 31 + letter.codePointAt(0)) % 1_000_003
  return hash % 100
}

const people = ['Anna', 'Ben', 'Chitra', 'Dev', 'Ela', 'Farid', 'Gita', 'Hamid', 'Ines', 'Jonas']
const root = document.querySelector('#root')
root.innerHTML = '<label>The new checkout for <b></b><br><input type="range" min="0" max="100" value="25"></label><ul></ul>'
const range = root.querySelector('input')

function show() {
  const share = Number(range.value)
  root.querySelector('b').textContent = `${share} of 100`
  root.querySelector('ul').innerHTML = people
    .map((person) => `<li>${person} is at place ${placeOf(person, 'new-checkout')} ${placeOf(person, 'new-checkout') < share ? '→ <b>new</b>' : ''}</li>`)
    .join('')
}
range.oninput = show
show()
```

Move the slider. Whoever has the new version keeps it, and the group only grows. The name of the feature is part of the number, so that it is not always the same people who test everything.

## How it works: a switch in the app

With a **feature flag**, the new checkout is already in the code, but it is off. You turn it on for your team, then for a few, then for everybody. If something is wrong, you turn it off. Nothing has to be built.

A flag costs something, too. As long as it is there, your code has two ways, and both have to work. So each flag gets an owner and a date on which it goes.

## How it works: the pages that are still open

Somebody opened your shop at noon. At four, you put a new version online. Their page now opens the cart and asks for `cart.1a.js`. If this file is gone, they see an error.

- Keep the old files online for some days. Their names have a fingerprint, so they do not get in the way.
- If a file is missing anyway, notice it, and load the page again at a good moment.
- An old page also talks to your new server. So change an API in two steps: first add the new field, and remove the old one much later.

## How it works: notice it first

Count errors for each version, and compare the new one with the last one. That finds a crash. But a button that lies under a banner throws no error. So also watch the number that your business lives on, such as payments per minute. If it falls while nothing is red, that is an alarm as well.

And decide before the release what too much is. In the middle of the noise, everybody hopes that it will go away by itself.

## Choose

| You change | Take | It costs |
| --- | --- | --- |
| A text or a colour | Everybody at once, and the last version if it was wrong | Hardly anything |
| A new checkout | A flag, a small group, and an alarm | Two ways in the code, for some weeks |
| An API that open pages use | Add, move over, and remove much later | Patience |
| Anything, on a Friday at four | Monday | Nothing |

You decide the same for many teams at once in [[design-teams]].

## Words to know

- **Canary:** a new version for a small group, for a short time, to compare it.
- **Rollback:** back to the last version.
- **Feature flag:** a switch for code that is already online.
- **Kill switch:** a flag that is only there to turn something off quickly.
- **Blast radius:** how many people a mistake can reach.

## Say it in one minute

“I assume that the release has a mistake, and I ask how many people meet it. So a risky change is behind a flag. First the team gets it, then five of 100, always the same people. An alarm compares errors and payments with the last version, and I have written down before when we stop. Then I turn the flag off, which takes seconds, and look for the reason in peace. Old files stay online for some days, because there are pages open from before. And I remove the flag when everybody has the new version.”
