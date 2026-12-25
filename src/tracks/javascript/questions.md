# Values and types

## What is the difference between `null` and `undefined`?

Core [undefined](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined)

### Answer

`undefined` is what JavaScript says when nobody has given a value: a missing argument, a missing property, a variable before its first value. `null` is a value that somebody wrote on purpose, and it means "nothing here".

In daily work, two differences matter. A default for a parameter steps in for `undefined`, but not for `null`. And `JSON.stringify` leaves out a property that is `undefined`, but keeps one that is `null`. In a PATCH request, that is the difference between "don't touch the phone number" and "delete the phone number".

`value == null` is true for both of them. It is the only place where I still use two equals signs.

## When do you use `??`, and when `||`?

Core [Nullish coalescing operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)

### Answer

`||` takes the right side for everything that counts as false, also for `0`, `''` and `false`. `??` takes it only for `null` and `undefined`.

So `volume || 50` turns the sound back on for everybody who has set it to 0. `volume ?? 50` leaves them alone. For default values I use `??`, and `||` only if an empty text should count as missing, too.

One detail: `a || b ?? c` is a syntax error. JavaScript insists on brackets there, because people would read it in different ways.

## Why is `0.1 + 0.2` not `0.3`, and what do you do with money?

Core [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

### Answer

Numbers are stored in binary, in 64 bits. A tenth has no exact form there, just as a third has none in decimals. So the sum is `0.30000000000000004`.

For money I count in the smallest unit: 1999 paise instead of 19.99 rupees. Whole numbers are exact up to `Number.MAX_SAFE_INTEGER`, about nine quadrillion. I divide only when I show the amount, and `Intl.NumberFormat` writes it the way people in that country expect.

When I compare measurements, I ask whether their difference is small enough, and not whether they are equal.

## An empty array: is it true or false?

Core [Equality operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality)

### Answer

True, because every object is. So `if (results)` says nothing about whether there are results. I write `if (results.length)`.

And still, `[] == false` is true. With two equals signs, JavaScript converts both sides until they fit: the array becomes an empty text, the text becomes 0, and `false` becomes 0 as well.

That is why I use three equals signs, and let the linter remind me.

## What does `for … in` do with an array that `for … of` does not?

Core [for...in](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...in)

### Answer

`for … in` walks over the names of properties, and names are texts: `'0'`, `'1'`, `'2'`. So `index + 1` becomes `'01'`. It also visits whatever else somebody has added to the array, or even to its prototype.

`for … of` gives the values in their order. It works with everything that is iterable: arrays, strings, maps, sets.

For an array I take `for … of`, with `list.entries()` if I need the position. For a plain object I take `Object.entries(object)`.

## How do you compare two objects?

Core [Equality comparisons and sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness)

### Answer

`===` asks whether both are the same object in memory, not whether they look the same. So `{ id: 1 } === { id: 1 }` is false.

Mostly I don't need to compare everything. I compare the id, or the two or three fields that matter. `JSON.stringify` on both sides is a quick trick with holes: it depends on the order of the properties, and it loses `undefined`. For a real deep comparison I take a tested function from a library, because dates, maps and cycles are easy to forget.

In React, I first ask why the object is a new one each time. Often it can stay the same, and then `===` is enough.

## `?.` stands everywhere in a pull request. What do you say?

Core [Optional chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining)

### Answer

`user?.address.city` stops as soon as `user` is `null` or `undefined`, and the whole expression becomes `undefined`. That is right where something may really be missing.

But each `?.` is a claim: "this can be missing". If it stands everywhere, nobody knows any more what is allowed to be missing. And an error, which somebody would report, turns into an empty place on the page, which nobody reports.

So I ask: which of these can really be empty? I would check that once, at the border where the data comes in, and trust it from there on.

## What is the difference between `Object.is` and `===`?

Senior [Object.is()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is)

### Answer

They disagree about two cases only. `NaN === NaN` is false, but `Object.is(NaN, NaN)` is true. And `0 === -0` is true, while `Object.is` can tell the two apart.

It matters because React compares state and dependencies with `Object.is`. With `===`, a dependency that is `NaN` would count as changed after every render.

There is a third way, in `includes`, `Set` and `Map`: `NaN` is equal to itself, and both zeros are the same. That is why `[NaN].includes(NaN)` is true, but `[NaN].indexOf(NaN)` is -1.

## How do you sort names so that people find themselves?

Senior [Intl.Collator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator)

### Answer

Not with `sort()` alone. It compares the numbers behind the letters, so "Zoe" comes before "anna", and "Ägidius" stands after both.

`Intl.Collator` knows the rules of a language: `names.sort(new Intl.Collator('de').compare)`. With `{ numeric: true }`, "Room 10" comes after "Room 2".

I create the collator once, and not inside of the comparison. For long lists, the docs recommend that instead of `localeCompare`. And I ask which language counts: the one of the page, not the one of the server that happens to do the sorting.

## Why does `'👨‍👩‍👧'.length` say 8?

[String: length](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length)

### Answer

Because `length` counts units of UTF-16, and not what people see. This family is three people, held together by two invisible joiners. Each person needs two units and each joiner one, which makes eight. The spread operator splits by code points and finds five. Only `Intl.Segmenter` sees one character.

It matters as soon as one cuts a text. `slice(0, 1)` leaves half of a person, and the page shows a question mark in a box. It matters for limits, too: `maxlength` counts UTF-16 units, while the database may count bytes.

So I agree with the backend on what we count, and I cut a text only where `Intl.Segmenter` says that a character ends.

## What is wrong with `Date`, and what comes after it?

[Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal)

### Answer

A `Date` is one point in time, and people use it for things that are none, such as a birthday. Whoever gets one can change it. Months begin at 0. It knows only two time zones, UTC and the one of the computer. And `new Date('2026-12-26')` is midnight in UTC, so somebody in New York sees the 25th.

`Temporal` has a type for each idea: `PlainDate` for a birthday, `ZonedDateTime` for a meeting, `Instant` for a line in a log. None of them ever changes. A calculation gives a new one.

Older browsers do not have it, so I check the support first, or load a polyfill. Without it, I send times as UTC, keep the name of the time zone next to them where it matters, and let `Intl.DateTimeFormat` show them.

# Scope, functions and “this”

## What is a closure, and where did you use one this week?

Core [[debounce-throttle]]

### Answer

A function together with the variables around the place where it was written. It can still use them when the outer function has returned long ago.

I use one whenever a function has to remember something: a click handler that knows its row, a timer that can be cancelled, a module with a private counter.

Two details. The function keeps the variable itself, not the value of that moment, so it sees later changes. And whatever a closure needs stays in memory for as long as the function lives. A forgotten listener can hold on to a lot that way.

## What is the temporal dead zone?

Core [let](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let)

### Answer

The time between the beginning of a block and the line with `let` or `const`. The name already exists there, but touching it throws a `ReferenceError`. With `var` I would get `undefined`, and look for the mistake somewhere else. So it is a help and no nuisance.

It still bites in some places: a default parameter that uses a later one, a class that is used above its definition, two modules that import each other.

`typeof` is no protection. For a name that does not exist at all it says `'undefined'`, but in the dead zone it throws.

## How does `this` get its value?

Core [[borrowed-methods]]

### Answer

From the way a function is called, not from the place where it was written. `cart.add()` gives `cart`. A plain `add()` gives `undefined`, in modules and classes. `new` gives the new object, and `call`, `apply` and `bind` take it as an argument.

Arrow functions have none of their own. They use the one from around them, and nobody can change that later.

The usual bug is a method that gets lost on its way: `button.addEventListener('click', cart.add)` passes only the function, and then `this` is the button. `() => cart.add()` repairs it.

## What is the difference between `call`, `apply` and `bind`?

Core [[borrowed-methods]]

### Answer

`call` and `apply` run the function at once, with a `this` that I choose. `call` takes the arguments one by one, `apply` takes them as a list. Since we have the spread operator, I hardly need `apply`.

`bind` does not run anything. It returns a new function that keeps its `this` for good, and its first arguments too, if I give it some. A later `call` or a second `bind` cannot change it.

One trap: every `bind` makes another function. So `removeEventListener('click', save.bind(form))` removes nothing.

## Why does `removeEventListener` sometimes do nothing?

Senior [EventTarget: removeEventListener()](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener)

### Answer

Because it looks for the same function, not for one that looks the same. Two arrow functions with the same text are two functions, and so is everything that comes out of `bind`. If nothing fits, there is no error.

The option `capture` has to be the same, too. The others, such as `passive`, do not matter.

I keep the function in a variable, or I avoid the question: with `addEventListener(…, { signal })`, one `abort()` removes all listeners that got this signal. For something that happens only once, there is `{ once: true }`.

## What is currying, and have you ever needed it?

Senior [Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)

### Answer

A curried function takes its arguments one after the other: `add(2)(3)` instead of `add(2, 3)`. Each call returns a function that remembers what it has got so far.

I use it when the first argument is known early and the second one late. `const change = (field) => (event) => save(field, event.target.value)` gives every input its handler. The middleware of Redux has this form, too: `store => next => action`.

For everything else I write normal parameters. They are easier to read. And each step makes a new function, which matters if I pass it to a component that compares its props.

## What does a generator do that a normal function cannot?

Senior [Generator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator)

### Answer

It can stop in the middle, hand out a value with `yield`, and go on later at the same place, with all its variables. The caller decides when. So it can describe a list that never ends, and calculates only what somebody asks for.

I use it for things that come in pages. An `async function*` fetches one page after the other, and `for await` walks over the items as if they were one list. If the loop ends early, the generator ends as well, and fetches nothing more.

Newer browsers also have helpers for iterators, such as `.filter()` and `.take(5)`. They work without building the whole list first.

## What can you do with an object that has `Symbol.iterator`?

Senior [Iteration protocols](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols)

### Answer

Everything that JavaScript does with a list: `for … of`, the spread operator, destructuring, `Array.from`, `new Set`, `Promise.all`. Arrays, strings, maps, sets and the results of `querySelectorAll` have it. A plain object does not, so `[...{}]` is an error.

The method returns an iterator: an object with `next()`, which answers `{ value, done }`. By hand that is fiddly, so I write it as a generator: `*[Symbol.iterator]() { yield* this.rows }`.

Then a class of my own feels like a part of the language: `for (const row of table)`.

## Where do private fields with `#` differ from `private` in TypeScript?

Senior [Private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements)

### Answer

`private` in TypeScript ends when the code is compiled. In the browser, everybody can read the field, and `JSON.stringify` writes it down. `#total` is private for real. Outside of the class it is a syntax error, and neither `Object.keys` nor JSON can see it.

`#` has a price. A `Proxy` around the object breaks every method that uses such a field, because the proxy does not have it. So it does not go well with libraries that work with proxies.

Inside of an app, `private` is enough for me. For a library that strangers use, I take `#`, because people build on whatever they can reach.

# Promises and time

## What does the event loop do?

Core [[event-loop]]

### Answer

JavaScript does one thing at a time. The event loop takes one task, for example a click, a timer or an answer from the network, and runs it to its end. Then it empties the queue of microtasks, where the callbacks of promises wait. After that the browser may draw, and the next task begins.

So a promise comes before a `setTimeout` with 0, although both sound like "at once".

And as long as one task runs, no click gets an answer and nothing new is drawn. That is why I split everything that takes longer than about 50 milliseconds.

## What does `async` in front of a function change?

Core [async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)

### Answer

It always returns a promise. What I return becomes its value, and what I throw becomes its rejection, even in the first line.

Inside, `await` pauses only this function. The rest of the page goes on. Everything before the first `await` still runs at once, as in any other function.

What it does not do: move work into the background. A loop that needs two seconds blocks the page for two seconds, with or without `async`. For that I need smaller pieces, or a Web Worker.

## `Promise.all` or `Promise.allSettled`: how do you choose?

Core [[promise-utils]]

### Answer

I ask whether the result is worth something if one part is missing. For `Promise.all` it is not: it gives all values, or the first error. A checkout needs the cart and the address. `Promise.allSettled` waits for all of them and never rejects. Each entry says how it ended, so a dashboard can show five boxes and one apology.

Neither of them starts or stops anything. The requests are already on their way. If one fails in `Promise.all`, the others go on, and only their results are ignored. If that costs something, I abort them.

## Why does `await` not work in a `forEach`?

Core [[concurrency]]

### Answer

It works, but nobody waits for it. `forEach` calls the function for each item and ignores what comes back. With an `async` function, that is a promise. So the line after `forEach` runs before the first item is finished, and an error gets lost.

One after the other: `for (const photo of photos) await upload(photo)`. All at the same time: `await Promise.all(photos.map(upload))`.

For two hundred photos I want neither of the two, but a few at a time.

## Why can a request "succeed" with status 500?

Core [Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

### Answer

Because `fetch` only rejects if no answer arrives: no network, blocked by CORS, or aborted. A 404 or a 500 is an answer, so the promise is fulfilled. I have to look at `response.ok`.

Then I read the body, and that is a second wait, which can fail on its own. If the server sends an error page in HTML, `response.json()` throws a `SyntaxError`, and this hides the real reason.

So I have one small function for the whole app. It checks `ok`, reads the body carefully, and throws an error with the status and a message that people understand.

## A promise fails, and nobody catches it. What happens?

Senior [Window: unhandledrejection event](https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event)

### Answer

The browser writes "Uncaught (in promise)" into the console and fires `unhandledrejection` on `window`. The page goes on, maybe with a spinner that never ends. Node is stricter: there, the process stops.

A classic trap is `try { return load() } catch { … }` in an async function. This `catch` never sees the error, because the promise leaves the function before it fails. With `return await load()` it works.

In production, I listen to `unhandledrejection` and report it. And I treat each one as a bug: somebody waited for something and never got an answer.

## Throw or reject: what should a function do that returns a promise?

Senior [Promise.try()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/try)

### Answer

Always reject. If it sometimes throws at once, every caller needs two safety nets: a `try` for the start and a `catch` for the end. Most people write only one.

The easiest way is `async`. Then even a mistake in the first line becomes a rejection. If I call a function of somebody else and don't know what it does, `Promise.try(fn)` puts both cases into one promise. In older browsers, a small `async` wrapper does the same.

One can argue that a wrong argument should throw at once, because it is a bug of the caller. What counts for me is that the whole API does the same.

## JavaScript has one thread. How can there be a race?

Senior [[latest-only]]

### Answer

Between two lines nothing can come in, but at every `await` the world may change.

Two examples. I send two searches, and the answer to the first one arrives last. Or I read a number, wait for the server, and write it back plus one, while another tab has done the same. Now one of the two is lost.

So after every `await` I ask: is this still what the person wants, and is what I read before still true? And where it really counts, for money or for seats, the server decides, because it is the only place that sees everybody.

## How do you cancel a request that nobody needs any more?

Senior [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)

### Answer

With an `AbortController`. I pass its `signal` to `fetch`, and after `abort()` the promise rejects with an `AbortError`. That is no failure, so I don't show it to anybody.

`AbortSignal.timeout(5000)` gives up after five seconds, with a `TimeoutError`, and that one I do show. `AbortSignal.any([…])` joins several reasons.

Two limits. The server may have done the work already, so aborting is no "undo". And my own async functions only stop if they look at the signal, for example with `signal.throwIfAborted()` between two steps.

## Everything in your page is async, and still it freezes. How?

[Using microtasks](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)

### Answer

In two ways. The simple one: `async` moves nothing away. A huge `JSON.parse` after an `await` still blocks the page.

The other one is harder to see. After each task, the browser empties the queue of microtasks before it draws or answers a click. If each callback adds the next one, such as a function that goes on with `Promise.resolve().then(step)`, this queue never gets empty. There is no loop to be seen, and the page is dead.

To let the browser breathe, the next step has to be a new task, for example with `setTimeout`, `MessageChannel` or `scheduler.yield()`. Really long work belongs in a Web Worker.

## What is a thenable, and how can one surprise you?

[await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)

### Answer

Any object with a method called `then`. `await` and `Promise.resolve` treat it like a promise and call this method. Libraries for databases use that: one chains `.where().limit()`, and the query only starts when somebody awaits it.

The surprise comes when an object has a `then` by accident. An async function that returns such an object calls this method, and if it never calls back, the function never finishes. There is no error, just silence. The same happens with a module that exports a function called `then`, because `await import('./steps.js')` calls it.

So I name nothing `then`. And if I want to hand out such an object from an async function, I put it into another one: `{ query }`.

## How do you read an answer while it is still arriving?

[Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)

### Answer

`response.body` is a stream. I take its reader, call `read()` again and again, and get pieces of bytes until `done` is true.

These pieces have nothing to do with the content. One can end in the middle of a line, or even in the middle of a letter. So a `TextDecoder` with `{ stream: true }` keeps half a letter until the rest arrives, and I do the same with half a line. Only complete lines go to `JSON.parse`.

It is worth the trouble for long answers, such as the text of an AI or a big table with one object in each line. And I need a way to stop: I abort the request, so that the server can stop working, too.

# Objects and memory

## What does the spread operator copy?

Core [[deep-clone]]

### Answer

Only the first level. `{ ...order }` is a new object, but its `address` is the same one as before. Whoever changes the street in the copy changes it in the original.

For state in React that is enough, as long as I copy every level on the way to the change. For a complete copy there is `structuredClone(order)`. It knows dates, maps, sets and even cycles.

What I avoid is `JSON.parse(JSON.stringify(order))`: dates become texts, and whatever is `undefined` disappears.

## Which array methods change the array itself?

Core [[undo-history]]

### Answer

`push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse` and `fill`. The others that I use every day, such as `map`, `filter`, `slice` and `concat`, give a new one.

`sort` and `reverse` are the trap, because they also return the array. `const sorted = items.sort()` looks like a copy, but `items` has changed, too. In React, that is a bug that shows up somewhere else.

There are safe versions: `toSorted`, `toReversed`, `toSpliced`, and `items.with(2, value)` instead of `items[2] = value`.

## How do you remove duplicates from a list?

Core [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

### Answer

For texts and numbers: `[...new Set(list)]`. The order stays as it was.

For objects that does nothing, because two objects with the same id are still two objects. There I use a `Map` with the id as its key: `[...new Map(users.map((user) => [user.id, user])).values()]`. The last one with an id wins, but stands at the place of the first.

Then I ask where the duplicates come from. If two pages of a list overlap, I join them properly there, and not in every component that shows the list.

## Does `const` protect an object from changes?

Core [Object.freeze()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze)

### Answer

No. `const` says that the name always means the same object. What is inside of this object can change.

`Object.freeze` protects the object, but only its first level. In a module, whoever tries to change it gets an error. In an old script nothing happens at all, which is worse.

In daily work I let TypeScript do it. `readonly` and `as const` cost nothing when the program runs, and they complain while I type.

## When do you take a `Map` instead of an object?

Core [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

### Answer

When the keys are data, and not names that I wrote into the code. A map takes any key, also an object. It knows its `size`, and has no inherited names. In a plain object, a user called `constructor` seems to exist already.

A map also keeps the order in which I added things. An object puts keys that look like whole numbers to the front, which surprises everybody who stores orders by their number.

For a fixed set of fields, and for what goes to a server, I take an object. `JSON.stringify` turns a map into `{}`.

## What can `structuredClone` not copy?

Senior [The structured clone algorithm](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm)

### Answer

Functions and DOM nodes. It does not skip them, it throws a `DataCloneError`. One `onClick` deep inside is enough.

Other things get lost without a word. An instance of my own class comes back as a plain object without its methods. A getter becomes the value that it had, and private fields are gone.

It is made for data that travels. `postMessage` and IndexedDB follow the same rules. So it is a good test, too: what cannot be cloned is not plain data, and maybe it does not belong in my state.

## What does `new Array(3)` give you?

Senior [Array() constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/Array)

### Answer

A list with the length 3 and nothing in it, not even `undefined`. `map` and `forEach` skip such holes, so `new Array(3).map(() => 0)` still has three of them.

`Array.from({ length: 3 }, (_, i) => i)` calls the function for each place and gives `[0, 1, 2]`.

`fill` has another trap: `new Array(3).fill([])` puts the same array into all three places. Whoever builds the board of a game like that and sets one field sets it in every row.

## What does `JSON.stringify` do with a date, `undefined` and a `Map`?

Senior [JSON.stringify()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)

### Answer

A date becomes a text, because it has a method `toJSON`, and it stays a text when I parse it. A property that is `undefined` or a function disappears. In an array it becomes `null`, so that the places stay right. `NaN` becomes `null`, too, and a `Map` becomes `{}`.

Two things throw: a cycle, and a `BigInt`.

So I check data where it comes in. If my type says `Date` and the server sends a text, TypeScript does not notice, and the app fails much later, at `getTime`.

## How does JavaScript find a method on an object?

Senior [Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain)

### Answer

It looks at the object first. If the property is not there, it goes on to its prototype, then to the prototype of that one, until the chain ends with `null`. `[].map` is found on `Array.prototype`.

Writing is different. `dog.name = 'Bruno'` writes to `dog` itself and leaves the prototype alone, as long as there is no setter on the way.

`class` is a nicer way to write this. Its methods stand once on the prototype, and all instances share them. A field with an arrow function is something else: every instance gets a copy of its own, and with ten thousand rows one can measure that.

## JavaScript cleans up its memory. How can there be a leak?

Senior [[pubsub]]

### Answer

The collector removes only what nobody can reach any more. A leak is something that I have forgotten, but that can still be reached: a listener on `window`, a timer that never ends, a cache without a limit, an element that left the page but still stands in a variable.

I look for it in the memory tab of the developer tools. I take a snapshot, open and close the dialog ten times, take another one, and compare. If ten dialogs are still there, the tool also tells me who holds them.

The repair is nearly always the same: whoever starts something also ends it.

## What is a `WeakMap` good for?

Senior [WeakMap](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)

### Answer

For remembering something about an object that belongs to somebody else. The entry does not keep its key alive. If an element leaves the page and nobody else holds it, what I have noted about it can go, too. With a normal `Map` I would have to delete it myself, and one day I would forget.

I use it for the state that belongs to an element, or for a result that I have calculated from an object.

The price: a text or a number cannot be a key, and I can neither count the entries nor walk over them. Otherwise a program could watch how the memory is cleaned up, and that is different in every browser.

## What does a `Proxy` do, and who uses it?

[Proxy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)

### Answer

It stands in front of an object and is asked first whenever somebody reads, writes or deletes a property. Vue and MobX use it to notice which part of a page reads which value. Immer uses it so that I can write `draft.done = true`, while it notes the change and makes a copy.

Three things to know. The proxy is not the object: `proxy === target` is false, so the two must not get mixed up. Objects with something hidden inside, such as `Map`, `Date` or a class with `#fields`, throw when their methods are called on a simple proxy. And each access costs a little.

So I use libraries that are built on it, but I rarely write one myself. A plain function is easier to understand for the next person.

## Why do the docs tell you to avoid `WeakRef`?

[WeakRef](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef)

### Answer

A `WeakRef` points to an object without keeping it alive. `deref()` gives the object, or `undefined` if it is gone. But nobody can say when it goes. That depends on the browser and on the memory, and it may never happen.

So nothing that people see may depend on it. What works on my laptop can fail on a phone with little memory. `FinalizationRegistry`, which calls me after an object is gone, has the same problem: the call may come late, or not at all.

The honest use is a cache for large things that can be loaded again. Even there I first try a cache with a limit, because I can test that one.

## How do you give 100 MB to a worker without copying them?

[Transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects)

### Answer

`postMessage` normally copies. That needs the memory twice, and the page waits for it. With a second argument I hand the memory over instead: `worker.postMessage(buffer, [buffer])`. Only the owner changes, so it is almost free. Afterwards, my own `buffer.byteLength` is 0, and I must not use it any more.

If both sides need the data at the same time, there is `SharedArrayBuffer`. Then I need `Atomics` against races, and the page has to be isolated from other origins with two special headers.

Before all that, I ask whether the worker can fetch the data itself. Often the page never needs it, only the result.

# The browser

## What is event delegation, and when is it worth it?

Core [Event bubbling](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling)

### Answer

One listener on the parent instead of one on every child. A click bubbles up from the button to the list, and there `event.target.closest('button')` tells me which one it was.

It is worth it for long lists, and for rows that appear later, because they need no listener of their own. React does the same inside: it listens at the root of the app.

Two traps. `event.target` can be the icon inside the button, which is why I use `closest`. And not every event bubbles. `focus` does not, but `focusin` does.

## When do you debounce, and when do you throttle?

Core [[debounce-throttle]]

### Answer

Both make a function run less often. Debounce waits until it is quiet: 300 milliseconds after the last letter, one search goes out. Throttle keeps a rhythm: at most once in 100 milliseconds, while somebody scrolls.

I ask whether the steps in between matter. For a search, only the end counts, so I debounce. For a line that shows how far somebody has read, I want to see the way, so I throttle.

Some cases need neither. For what one sees, `requestAnimationFrame` is a better rhythm, and an `IntersectionObserver` tells me that something is visible, without listening to every scroll.

## `defer` or `async`: what do you put on a script?

Core [The Script element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)

### Answer

Without both, the browser stops reading the page, loads the script and runs it. With either of them, it goes on reading while the script loads.

`defer` runs scripts after the page has been read, in the order in which they stand there. That is right for my app. `async` runs each one as soon as it has arrived, in any order. That fits something that stands alone, such as statistics.

`type="module"` waits like `defer`, without me writing it. That is what a tool like Vite gives me, so I rarely write either of them.

## Where do you keep data in the browser?

Core [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)

### Answer

It depends on who needs it. A cookie travels with every request, so it is small and right for a session. With `HttpOnly`, no script can read it. `localStorage` keeps some texts, about 5 MB, for example the theme. It is synchronous, so large values block the page. `sessionStorage` is the same for one tab. IndexedDB takes much more, even files, and does not block: drafts, or data for working offline.

Two rules. No secret goes where scripts can read it, because one hole is enough to steal it. And all of this can be gone tomorrow, so what really matters is also on the server.

## Why is `innerHTML` dangerous, and what do you use instead?

Core [Element: innerHTML](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)

### Answer

Because the text of a stranger becomes a part of my page. A comment such as `<img src=x onerror=…>` runs its code with the login of everybody who reads it. That is cross-site scripting. A `<script>` that comes in this way does not run, so a quick test with one looks harmless.

For text I use `textContent`. React does the same with everything in curly brackets, and its way out is called `dangerouslySetInnerHTML` for a reason.

If it has to be HTML, such as a comment with bold words, a sanitizer like DOMPurify cleans it first. A Content Security Policy is the second net.

## On which way does a click travel through the page?

Senior [EventTarget: addEventListener()](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)

### Answer

First down, then up. It starts at `window`, goes down to the element, which is called capturing, and then bubbles up again. Listeners normally hear it on the way up. With `{ capture: true }` they hear it on the way down, before everybody below them.

`stopPropagation` ends this journey. `preventDefault` is something else: it tells the browser not to follow the link or send the form.

I avoid `stopPropagation`, because somebody further up may rely on hearing every click: the menu that closes when one clicks outside of it, or the statistics. I rather look at `event.target` and decide there.

## What is CORS, and whom does it protect?

Senior [Cross-Origin Resource Sharing](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

### Answer

A page may send requests to another origin, but it may not read the answer, unless that server allows it with `Access-Control-Allow-Origin`. For anything unusual, such as a body in JSON or a header of my own, the browser asks first, with an `OPTIONS` request.

It protects people, not the server. Without it, any page could use my login to read my mail. `curl` does not care about CORS at all, so the server still has to check who is asking.

So the repair is always at the server, or in a proxy on my own domain. `mode: 'no-cors'` repairs nothing: the answer arrives, and I cannot read it.

## What is layout thrashing?

Senior [Critical rendering path](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path)

### Answer

The browser likes to wait. I change ten styles, and it works out the layout once, before it draws. But if I ask for a size in between, such as `offsetHeight`, it has to do that at once to give me a right answer.

In a loop that reads and writes in turn, this happens for every row: a hundred layouts instead of one. The repair is boring: first read all sizes, then write all changes.

For movement I use `transform` and `opacity`, because they need no new layout. And I don't guess: the performance panel shows such forced layouts, with the line that caused them.

## When is `requestAnimationFrame` better than `setTimeout`?

Senior [Window: requestAnimationFrame()](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

### Answer

For everything that moves. The browser calls me right before it draws the next picture, as often as the screen shows one: 60 times a second, or 120. `setTimeout` does not know this rhythm. So it calculates twice for one picture, or misses one.

In a hidden tab, it pauses. That saves the battery, but it is the wrong tool for something that has to go on.

And I work with the time that the callback gets, instead of counting calls. Otherwise my animation runs twice as fast on a screen with 120 Hz.

## Two tabs of your app are open. How do they talk to each other?

[Broadcast Channel API](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API)

### Answer

With a `BroadcastChannel`. One tab sends a message, and all others of the same origin get it. I use it for "signed out": one click, and every tab goes to the login. The older way is the `storage` event. It fires in the other tabs when `localStorage` changes, but not in the one that has changed it.

Sometimes only one tab should do the work, for example keep a connection open. For that there are Web Locks: `navigator.locks.request('connection', work)` lets one tab in, and the others wait. If this tab is closed, the next one gets its turn.

What I would not do is choose a "main tab" by hand in `localStorage`. If it crashes, nobody tells the others.

# Modules and tools

## When do you load code with `import()`?

Core [import()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)

### Answer

When not everybody needs it at the start: another page, an editor, a chart, a dialog that few people open. `import()` returns a promise for the module, and the bundler makes a file of its own out of it.

The module runs only once, no matter how often I import it. So I can start loading when the pointer reaches the button, and the click feels fast.

One thing is easy to forget: this request can fail. The network is gone, or we have released a new version and the old file does not exist any more. Then the page needs an answer, for example loading itself again.

## What is the difference between ES modules and CommonJS?

Senior [JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

### Answer

`import` is settled before any code runs. So tools can see what is used, leave out the rest, and complain about a name that does not exist. `require` is an ordinary call, which happens when its line is reached.

An import is also a live view of the variable in the other module. If that module changes its `let count`, I see the new number. A value that I took out of `require` stays as it was.

Modules are always strict, and may use `await` at the top. Browsers know only `import`. If I need something later, or only sometimes, there is `import()`.

## What is tree shaking, and why does it sometimes not work?

Senior [Tree shaking](https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking)

### Answer

The bundler leaves out exports that nobody imports. It can do that because `import` and `export` are settled before the code runs.

But it has to be careful. A file that does something while it loads, for example change a global object, must stay. A library can promise in its `package.json` that its files don't: `"sideEffects": false`.

It mostly fails with CommonJS libraries, and with everything that hangs on one big object. `import _ from 'lodash'` brings all of it, even if I use one function. I don't guess, I look at the finished bundle, before and after.

## Two modules import each other. What happens?

[JavaScript modules, cyclic imports](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules#cyclic_imports)

### Answer

It often works, and that is the bad part. One of the two has to run first, and at this moment the exports of the other are not ready. If it only uses them later, inside of a function, everything is fine. If it needs them while it loads, as in `class Admin extends User`, I get "Cannot access 'User' before initialization".

Which one runs first depends on who is imported first. So one new import in a third file can break an app that has worked for years.

The repair is to put what both need into a third module. And a rule of the linter, such as `import/no-cycle`, makes sure that it stays that way.
