# The life of an effect

A component lives once: it mounts, updates and unmounts. Its effects live differently. They start and stop as often as they have to, each one for itself. If you know what decides this, you can write effects that run neither too often nor too rarely.

## The concept

Think of a day at work. It begins once and it ends once. In between you make phone calls: first to Pune, later to Mumbai, sometimes two at the same time. Nobody would say: "When the day begins, I pick up the phone, and when it ends, I hang up." A call depends on **whom you need to talk to**, not on the time of the day.

The component is the working day. An effect is a phone call. So look at every effect alone, and ask only two questions: when must it start again, and how does it stop?

## What you will learn

- Why an effect can live several times during one life of its component
- Which values an effect reacts to, and why you cannot choose them
- Five honest ways to make an effect run less often
- When one effect should be two

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Pune</button> <button>Mumbai</button> <button class="quiet">Sound</button><p></p><ol></ol>'
const [pune, mumbai, sound, text, list] = root.children
const state = { city: undefined, muted: false }

function update(change) {
  const before = { ...state }
  Object.assign(state, change)
  text.textContent = `${state.city}, sound ${state.muted ? 'off' : 'on'}`

  // Does this change need another line?
  if (before.city !== state.city) {
    if (before.city) note(`hang up on ${before.city}`)
    note(`call ${state.city}`)
  }
}

const note = (text) => list.insertAdjacentHTML('beforeend', `<li>${text}</li>`)
pune.onclick = () => update({ city: 'Pune' })
mumbai.onclick = () => update({ city: 'Mumbai' })
sound.onclick = () => update({ muted: !state.muted })
update({ city: 'Pune' })
```

This is well written. The heart of it is one question: "Does this change need another line?" You answer it by comparing old and new values by hand. With every new option you have to think about it again, and with three connections there are three such questions.

## How React solves it

You answer the question once, with the **dependency list**. After every render, React compares each value in the list with the value from the last time.

- **All are the same:** nothing happens. The effect lives on.
- **One is different:** React stops the effect with the old values, and starts it with the new ones.

So an effect does not know whether the component is mounting or updating. It does not need to. It only knows: "I belong to Pune", and one day somebody tells it to stop.

## One component, many lives

The picture shows ten seconds of the same component. Choose what happens in it.

[picture]

In the second case nobody has changed the city. Still, there is a new line for every letter. Let us find out why.

## What an effect reacts to

A value is **reactive** if it can be different in the next render. These values belong in the list, and the linter tells you when one is missing: "React Hook useEffect has a missing dependency: 'city'".

| The effect reads | In the list? | Because |
| --- | --- | --- |
| props, state, context | yes | they can change |
| something calculated from them in the component | yes | it changes with them |
| a constant outside the component | no | it is always the same |
| a setter from `useState`, or a ref | not needed | React always gives you the same one |
| `ref.current`, or the address of the page | no | they change without a render, so React would not notice |

You do not choose. The list is a description of your code. If you leave something out, the effect does not run "less often". It works with old values.

## Change the code, not the list

If an effect starts too often, do not ask "what can I leave out?". Ask: **"why does my effect need this value?"** There are five good answers.

1. **It does not belong in an effect.** Somebody pressed a button, so do it in the handler of the button. Chapter [[no-effect]] is about that.
2. **There are two things in one effect.** Split it.
3. **It is an object or a function that the component makes.** Create it inside the effect, or outside the component.
4. **You read a state only to calculate the next one.** Pass a function: `setMessages((all) => [...all, message])`.
5. **You want to read a value, but not to react to it.** Use an Effect Event.

The third one surprises most people, so here it is. Type a few letters and read the console:

```tsx run
import { useEffect, useState } from 'react'

export default function App() {
  const [text, setText] = useState('')
  const options = { city: 'Pune', retry: true }

  useEffect(() => {
    console.log('call', options.city)
    return () => console.log('hang up on', options.city)
  }, [options])

  return (
    <label>
      Message <input value={text} onChange={(e) => setText(e.target.value)} />
    </label>
  )
}
```

Every letter is a render. Every render runs the function again, and with it the line `const options = { … }`. This makes a **new** object, and React compares objects by identity: `{} === {}` is `false`. So for React, "options" has changed. Move the line into the effect, use `[]`, and the calls stop.

## One effect for each thing

This effect does two things that have nothing to do with each other:

```tsx
useEffect(() => {
  const line = connect(city)
  const timer = setInterval(saveDraft, 5000, draftId)
  return () => {
    line.close()
    clearInterval(timer)
  }
}, [city, draftId])
```

Now a new draft hangs up the phone, and a new city restarts the timer. Write two effects, each with its own list. A simple test: if you delete one half, does the other half still make sense? Then it is a separate effect.

## Read without reacting

An order should ring, unless the sound is off. The sound must not cause a new line. It should only be looked up when an order arrives. That part is not synchronisation. It is an **event**, which happens to begin inside an effect.

```tsx run
import { useEffect, useEffectEvent, useState } from 'react'

export default function App() {
  const [city, setCity] = useState('Pune')
  const [muted, setMuted] = useState(false)

  const onOrder = useEffectEvent((from: string, number: number) => {
    console.log(`${from}: order ${number} ${muted ? '(silent)' : '♪ ring'}`)
  })

  useEffect(() => {
    console.log('call', city)
    let number = 0
    const timer = setInterval(() => onOrder(city, ++number), 1000)
    return () => {
      console.log('hang up on', city)
      clearInterval(timer)
    }
  }, [city])

  return (
    <>
      <h1>{city}</h1>
      <button onClick={() => setCity(city === 'Pune' ? 'Mumbai' : 'Pune')}>Other city</button>{' '}
      <button className="quiet" onClick={() => setMuted(!muted)}>{muted ? 'Sound on' : 'Sound off'}</button>
    </>
  )
}
```

Switch the sound off. The next order is silent, and nobody hangs up. An Effect Event always sees the newest values. There are three rules:

- Call it only from effects of the same component.
- Do not put it in the list, and do not pass it to other components or Hooks.
- Give it what it is about as an argument, like `city` here. Then the effect still reacts to the city.

And it is no trick to get rid of a dependency. Use it only for something that really is an event.

## When it goes wrong

- **It starts again with every letter.** There is an object or a function in the list that the component makes new in each render.
- **It starts again and again, and nobody touches anything.** The effect sets a state that is in its own list. An updater helps: `setTicks((n) => n + 1)`.
- **It works with old values.** Somebody has silenced the linter with a comment. Remove the comment first, and read what it says.
- **A new address does not start it.** `location.pathname` is no state, so changing it does not render. Read it with a Hook of your router.
- **Two things always start together.** They are in the same effect. Split it.

## Words to know

- **Reactive value**: something that can be different in the next render.
- **Dependency**: a reactive value that the effect reads.
- **Start and stop again**: what React does when a dependency has changed. The docs call it "re-synchronize".
- **Effect Event**: a function made with `useEffectEvent`. It sees the newest values, and the effect does not react to them.

## Try it yourself

1. In the example with the message, keep `options` where it is, but put `[options.city, options.retry]` in the list. Does it work? What is the price?
2. In the last example, move `muted` into the effect and into its list. What do you hear, or rather read, when you switch the sound off?
3. Add a second effect that shows the city in the title of the page. Why should it not be part of the first one?

## Recap

- A component mounts once. An effect can start and stop many times in between.
- React compares the list after every render, value by value. A new object is a new value.
- The list follows from the code. To change the list, change the code.
- One effect for one thing. What should be read but not reacted to goes into an Effect Event.
