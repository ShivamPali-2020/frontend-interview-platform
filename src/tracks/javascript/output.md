Every question has a title, under which the answer is saved, a page to read more, the code, what its console says, and why.
`docs/content.md` explains the format, and `output.test.ts` runs everything and compares. The code is a script as on any page,
and not a module, so `var` and `this` behave as they do in old code.

# Hoisting and scope

## A discount inside a block

[var](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var)

```js run
var price = 100

function checkout(isMember) {
  console.log(price)
  if (isMember) {
    var price = 80
  }
  console.log(price)
}

checkout(true)
checkout(false)
console.log(price)
```

```console
undefined
80
undefined
undefined
100
```

```traps
Uncaught ReferenceError: Cannot access 'price' before initialization
```

`var` belongs to the whole function, not to the block around it. Before the first line runs, JavaScript has already found all declarations and has created an empty `price` for `checkout`. This is called **hoisting**. Only the assignment stays where it is.

So the price of 100 is hidden inside the function, from the first line on. It is hidden even for somebody who is not a member, although the line with 80 never runs for them.

With `let price = 80`, the new price would live only between the braces, and both lines outside of them would print 100.

### And then they ask: is `let` not hoisted?

It is. The block knows the name from its beginning. But until the declaration has run, nobody may use it, and you get an error instead of a silent `undefined`.

## Two names, one line too early

[let, and its dead zone](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz)

```js run
console.log(typeof voucher)
console.log(typeof coupon)

let coupon = 'SUMMER'
console.log(typeof coupon)
```

```console
undefined
Uncaught ReferenceError: Cannot access 'coupon' before initialization
(nothing)
```

```traps
string
Uncaught ReferenceError: voucher is not defined
```

Nobody has declared `voucher`. For such a name, `typeof` is the polite way to ask: it says "undefined", where every other way of reading it would throw.

`coupon` is different. It exists from the first line on, but it has no value before its declaration runs. This time is called the **temporal dead zone**. Here every access throws, and `typeof` is no exception. The error ends the script, so the last line never runs.

### And then they ask: why is that better than `undefined`?

Because it finds a real mistake at the place where it happens. With `var`, the code goes on with `undefined`, and the error appears somewhere else, much later. It also keeps the promise of `const`: nobody ever sees it with two different values.

## Three functions with one name

[Hoisting](https://developer.mozilla.org/en-US/docs/Glossary/Hoisting)

```js run
track('page')

function track(event) {
  console.log('first:', event)
}

track('click')

function track(event) {
  console.log('second:', event)
}

var track = (event) => console.log('third:', event)

track('exit')
```

```console
second: page
second: click
third: exit
```

```traps
first: page
first: click
second: exit
Uncaught TypeError: track is not a function
```

A function declaration is hoisted together with its body. There are two with the same name, so the second one replaces the first, before a single line has run. Nobody can ever call the first one.

`var track` finds a name that is already there and changes nothing. But the assignment is an ordinary line. When the script arrives there, the arrow function takes over.

This happens for real when a page loads two old scripts and both of them define `init` or `track`. No error appears, and one of the two is silently gone.

### And then they ask: what happens to this code in a module?

It does not start at all. In a module, two functions with one name are a syntax error. That is one more reason to use modules.

## Where does the function look?

[Closures and scope](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)

```js run
const city = 'Pune'
const print = () => console.log(city)

function trip() {
  const city = 'Mumbai'
  const printHere = () => console.log(city)
  print()
  printHere()
  return printHere
}

const later = trip()
later()
```

```console
Pune
Mumbai
Mumbai
```

```traps
undefined
Uncaught ReferenceError: city is not defined
```

A function looks for a name at the place where it was **written**, not where somebody calls it. `print` stands outside of `trip`, so it only knows Pune, even when `trip` calls it. This is called lexical scope: you can read from the text of the program which variable is meant.

`later` runs after `trip` is finished. Its variable `city` is still there, because a function that uses it is still alive.

### And then they ask: is there anything in JavaScript that depends on the caller?

Yes, `this` in an ordinary function. That is why the two are so easy to confuse. A variable depends on where the function stands, and `this` on how it is called.

## A default that counts

[Default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters)

```js run
let nextFee = 5
const fee = () => nextFee++

function total(price, delivery = fee()) {
  return price + delivery
}

console.log(total(20))
console.log(total(20, 0))
console.log(total(20, undefined))
console.log(total(20, null))
```

```console
25
20
26
20
```

```traps
27
NaN
```

A default value is not calculated once. It is calculated in every call that needs it. The first call takes 5, and the third one takes 6.

The second call does not need it, because 0 is a value like any other. `undefined` counts as "not given", so the default steps in. `null` does not: somebody has said "empty" on purpose. And because `null` becomes 0 in an addition, you get 20 and no warning.

### And then they ask: your server sends `null` for empty fields. What does that mean for your defaults?

That they never step in. I turn `null` into a default at the border, where the data arrives, for example with `answer.delivery ?? 5`. The operator `??` treats `null` and `undefined` the same.

# Closures

## Two loops, six timers

[The loop with let](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for#lexical_declarations_in_the_initialization_block)

```js run
for (var table = 1; table <= 3; table++) {
  setTimeout(() => console.log('var', table))
}

for (let table = 1; table <= 3; table++) {
  setTimeout(() => console.log('let', table))
}
```

```console
var 4
var 4
var 4
let 1
let 2
let 3
```

```traps
var 1
var 2
var 3
let 4
```

The timers run after both loops are finished. The question is only what they find then.

With `var` there is one variable for the whole loop, and all three functions look at the same one. It stands at 4, because that is the value that ended the loop. With `let`, every round gets a variable of its own, and each function keeps the one of its round.

A closure does not remember a value. It remembers a **variable**.

### And then they ask: how did people solve this before `let`?

With one more function for each round: `(function (table) { setTimeout(…) })(table)`. A call creates a new variable, and that is what every round needs. You still find this in old code.

## The cart that says 0

[Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)

Two dishes are added to a cart. What do the four lines say?

```js run
function createCart() {
  let count = 0
  return {
    count,
    add: () => ++count,
    read: () => count,
  }
}

const cart = createCart()
cart.add()
cart.add()
console.log(cart.count)
console.log(cart.read())

cart.count = 10
console.log(cart.add())
console.log(createCart().read())
```

```console
0
2
3
0
```

```traps
1
10
11
```

`count` in the object is a copy. It was made when `createCart` returned, and at that moment the number was 0. `add` and `read` do not have a copy. They use the variable itself, and they share it.

That is why writing 10 into `cart.count` changes nothing important. Only the copy is different, and `add` goes from 2 to 3. A second cart starts at 0, because every call of `createCart` creates a new variable.

### And then they ask: how can `cart.count` always be right?

With a getter: `get count() { return count }`. It looks like a field and runs like a function. Then nobody can change it from outside either.

## The guest changes at the last moment

[Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)

```js run
let guest = 'Asha'

const card = `Table for ${guest}`
setTimeout(() => console.log(`Hello ${guest}`))

guest = 'Ravi'
console.log(card)
setTimeout(console.log, 0, `Bye ${guest}`)

guest = 'Mia'
```

```console
Table for Asha
Hello Mia
Bye Ravi
```

```traps
Table for Ravi
Hello Asha
Hello Ravi
Bye Mia
```

There are three moments, and each line belongs to one of them.

- **The card** is a finished text. It was put together in line 3, and later changes do not reach it.
- **Hello** stands inside a function. It looks at `guest` when the timer runs it, and by then Mia is there.
- **Bye** is an argument. Arguments are calculated at once, when `setTimeout` is called, so it still says Ravi.

When something shows an old value, or a value that is too new, ask one question: does this code hold a value or a function?

### And then they ask: where do you meet this in React?

In every handler and every effect. The variables of a render are constants, so a function from an old render sees the old values for ever. People call that a stale closure.

## Once, or not?

[The operator ??=](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing_assignment)

```js run
function once(load) {
  let result
  return () => (result ??= load())
}

let requests = 0
const loadUser = once(() => {
  requests++
  return { name: 'Asha' }
})
const loadPhoto = once(() => {
  requests++
  return null
})

loadUser()
loadUser()
console.log(requests)

loadPhoto()
loadPhoto()
console.log(requests)
```

```console
1
3
```

```traps
2
4
```

`result` survives between the calls, because the returned function keeps it. So far, this is a good cache.

But `??=` only asks whether the left side is `null` or `undefined`. This user has no photo, so the honest answer of the server is `null`. For the cache, that looks like "never loaded", and it asks again. And again.

A cache has to know **whether** it has an answer, and not only which one. A second variable does it, `let done = false`, or a `Map` with `has`.

### And then they ask: would `||=` be better here?

Worse. It also loads again after 0, an empty text and `false`. A user with 0 messages would ask the server every time.

# this

## One greeting, four calls

[this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)

```js run
const shop = {
  city: 'Pune',
  greet() {
    console.log('greet:', this.city)
  },
  wave: () => {
    console.log('wave:', this.city)
  },
}

shop.greet()
shop.wave()

const { greet } = shop
greet()
shop.greet.call({ city: 'Goa' })
```

```console
greet: Pune
wave: undefined
greet: undefined
greet: Goa
```

```traps
wave: Pune
Uncaught TypeError: Cannot read properties of undefined (reading 'city')
```

For an ordinary function, `this` is decided by the **call**. Look at what stands before the dot: in `shop.greet()` it is the shop. In `greet()` there is nothing, so an old script takes the window, and the window has no city. With `call` you say it yourself.

An arrow function has no `this` of its own. It takes the one from the place where it was written. The braces of an object are not such a place, only a function or a class is. So `wave` sees the `this` of the script, which is the window again.

### And then they ask: what changes in a module or in strict mode?

There, a call without a dot gets `undefined` and not the window. So `greet()` would throw "Cannot read properties of undefined". That is better: you find the mistake at once.

## The tip goes missing

[Arrow functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions)

Three ways to add a tip to two prices. What comes out?

```js run
const bill = {
  tip: 10,
  prices: [100, 200],
  classic() {
    return this.prices.map(function (price) {
      return price + this.tip
    })
  },
  arrow() {
    return this.prices.map((price) => price + this.tip)
  },
  helped() {
    return this.prices.map(function (price) {
      return price + this.tip
    }, { tip: 1 })
  },
}

console.log(bill.classic().join(' '))
console.log(bill.arrow().join(' '))
console.log(bill.helped().join(' '))
```

```console
NaN NaN
110 210
101 201
```

```traps
100 200
undefined undefined
```

In `classic`, `this.prices` is right, because `bill.classic()` has a dot. But the function inside is called by `map`, and `map` calls it without one. Its `this` is the window, the window has no tip, and 100 plus `undefined` is `NaN`.

The arrow function in `arrow` has no `this` of its own, so it uses the one of the method around it. That is the main reason why callbacks are arrow functions today.

`helped` shows an old door: `map`, `filter` and `forEach` take a second argument, and it becomes the `this` of the callback.

### And then they ask: when would you not use an arrow function?

For the methods of an object or a class, if they need `this` of the object. And for a function that has to find out who called it, such as an old event handler that reads `this` instead of `event.currentTarget`.

## Bound for ever?

[bind](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind)

```js run
function sign() {
  console.log(this.author ?? 'nobody')
}

const asha = sign.bind({ author: 'Asha' })
asha()
asha.call({ author: 'Ravi' })
asha.bind({ author: 'Mia' })()

const letter = { author: 'Ben', asha }
letter.asha()

new asha()
```

```console
Asha
Asha
Asha
Asha
nobody
```

```traps
Ravi
Mia
Ben
```

`bind` gives you a new function whose `this` is fixed. Nothing can change it afterwards: not `call`, not a second `bind`, and not a dot. The first one wins.

Only `new` is stronger. It creates a new, empty object and uses that as `this`. The object has no author, so nobody signs.

### And then they ask: sort the rules by strength.

`new` first, then `bind`, then `call` and `apply`, then the dot, and at the end the window or `undefined`. Arrow functions do not take part, because they have no `this` that could be set.

## The timer that forgot its name

[setTimeout and this](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#functions_are_called_with_the_global_this)

`ring` is called four times. Who rings?

```js run
const tea = {
  label: 'Tea',
  start() {
    setTimeout(this.ring)
    setTimeout(() => this.ring())
    setTimeout(this.ring.bind({ label: 'Coffee' }))
    this.ring()
  },
  ring() {
    console.log(
      this === window
        ? 'The window rings'
        : `${this.label} rings`,
    )
  },
}

tea.start()
```

```console
Tea rings
The window rings
Tea rings
Coffee rings
```

```traps
undefined rings
Uncaught TypeError: this.ring is not a function
```

The last line of `start` runs first, because timers wait until the script is finished.

Then the three timers. `setTimeout(this.ring)` hands over the function and nothing else. Which object it came from is lost, and the browser calls it with the window. The arrow function keeps the whole call, `this.ring()` with its dot. And `bind` has a `this` built in, here a different one.

The same thing happens with `button.addEventListener('click', cart.add)`. There, `this` is the button.

### And then they ask: which one do you write?

The arrow function. One can read it without knowing the rules, and it also protects me from extra arguments that the caller sends along.

## The copy of a button

[Class fields](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields)

```js run
class Button {
  label = 'Order'
  press() {
    console.log('press:', this?.label)
  }
  tap = () => console.log('tap:', this.label)
}

const button = new Button()
const { press, tap } = button
press()
tap()

const copy = { ...button, label: 'Cancel' }
copy.tap()
console.log(typeof copy.press)
```

```console
press: undefined
tap: Order
tap: Order
undefined
```

```traps
press: Order
tap: Cancel
tap: undefined
function
```

`press` is a method. It lives once, on the prototype of the class, and its `this` comes from the call. Without a dot it is `undefined`, because the code of a class is always strict.

`tap` is a field with an arrow function. Every button gets its own one, and it is tied to this button for ever. So also the copy, which says "Cancel" everywhere, still taps the old button and prints "Order".

And the three dots copy only what belongs to the object itself. `press` belongs to the prototype, so the copy does not have it.

### And then they ask: method or arrow function in a class?

A method, if nobody takes it away from its object. It exists only once and can be replaced in a subclass. The arrow function is handy for handlers that are passed on, and it costs one function for every object.

# Types and copies

## The number from a text field

[Addition](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition)

```js run
const quantity = '2' // what somebody has typed

console.log(quantity * 3)
console.log(quantity + 3)
console.log(quantity + 3 - 3)
console.log(quantity - -3)
console.log(1 + 2 + quantity)
console.log(+quantity + 3)
```

```console
6
23
20
5
32
5
```

```traps
2
122
NaN
```

A text field always gives you a text. `*` and `-` only know numbers, so they turn the text into one. `+` also joins texts, and if one side is a text, it does that.

So the third line is no joke: "2" and 3 become "23", and then `-` makes a number of it, and 20 is left. JavaScript works from left to right, so `1 + 2 + '2'` first adds and then joins: "32".

The real mistake is not the plus. It is that a text went so far into the program. Turn it into a number where it comes in, with `Number(field.value)` or `field.valueAsNumber`, and check for `NaN` there.

### And then they ask: `Number('')` is 0. Is that a problem?

Often. An empty field and a zero are different answers. So I look for the empty text first, and only then I calculate.

## Three tables, all with number 10

[parseInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt)

```js run
const tables = ['10', '10', '10']

console.log(tables.map(Number).join(' '))
console.log(tables.map(parseInt).join(' '))
console.log(tables.map((text) => parseInt(text)).join(' '))
```

```console
10 10 10
10 NaN 2
10 10 10
```

```traps
10 0 0
10 10 2
NaN NaN NaN
```

`map` calls its function with three arguments: the item, its position and the whole array. `Number` takes one and ignores the others. `parseInt` takes two, and the second one is the base of the number system.

So it gets `parseInt('10', 0)`, `parseInt('10', 1)` and `parseInt('10', 2)`. Base 0 means "decide yourself", and gives 10. Base 1 does not exist, so the answer is `NaN`. In base 2, "10" is two.

### And then they ask: what do you learn from it, apart from `parseInt`?

Not to pass on a function that I do not own, if the caller sends more than one argument. Next year it may get a second parameter, and my code changes without a change. With an arrow function I decide what arrives.

## The cheapest first

[sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)

```js run
const prices = [100, 9, 25, 1]
const sorted = prices.sort()

console.log(sorted.join(' '))
console.log(prices.join(' '))

const better = prices.toSorted((a, b) => a - b)
console.log(better.join(' '))
console.log(prices.join(' '))
```

```console
1 100 25 9
1 100 25 9
1 9 25 100
1 100 25 9
```

```traps
100 9 25 1
100 25 9 1
```

Two surprises in one line. Without a function, `sort` compares **texts**, and "100" comes before "25" as "ba" comes before "c". And it sorts the array itself. `sorted` is not a new list, but the same one under a second name.

`toSorted` leaves the original alone and returns a new array. The function says how to compare: a negative number means that `a` comes first.

In React the second surprise is the more expensive one. If you sort a state directly, React sees the same array and may not render, and every other component that uses it gets a new order.

### And then they ask: and names, such as "Zoe", "Émile" and "asha"?

With `(a, b) => a.localeCompare(b)`. Without it, all capital letters come before the small ones, and É comes after all of them.

## A copy of an order

[Spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax)

```js run
const order = { dish: 'Idli', address: { city: 'Pune' } }

const copy = { ...order }
copy.dish = 'Dosa'
copy.address.city = 'Goa'
console.log(order.dish)
console.log(order.address.city)

const deep = structuredClone(order)
deep.address.city = 'Delhi'
console.log(order.address.city)
```

```console
Idli
Goa
Goa
```

```traps
Dosa
Pune
Delhi
```

The three dots copy one level. `dish` is a text, so the copy has its own. `address` is an object, and what is copied is only the way to it. Both orders point at the same address, and Goa appears in both.

`structuredClone` copies everything, down to the last level. So the change to Delhi stays in the copy.

### And then they ask: do you always make a deep copy, then?

No. It costs time, it loses functions, and in React every part looks new, so everything renders. I copy only the way to the change: `{ ...order, address: { ...order.address, city: 'Goa' } }`. All other parts stay the same objects.

## Is null smaller than zero?

[Equality and sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness)

```js run
console.log(null == 0)
console.log(null > 0)
console.log(null >= 0)
console.log([NaN].indexOf(NaN))
console.log([NaN].includes(NaN))
```

```console
false
false
true
-1
true
```

```traps
0
```

`==` has a rule of its own for `null`: it is equal to `undefined`, and to no other value. `>` and `>=` do not have this rule. They turn `null` into the number 0. So it is not greater than 0, but "greater or equal" is true.

In real code this looks like `if (discount >= 0)`. It lets a missing discount pass, and nobody sees a warning.

`NaN` is the only value that is not equal to itself. `indexOf` compares like `===`, so it never finds one. `includes` is younger and was built to find it.

### And then they ask: is there a good use for `==`?

One: `value == null` is true for `null` and for `undefined`, and for nothing else. Many teams allow exactly this and forbid the rest.

## The seats come back in another order

[Map or object?](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map#objects_vs._maps)

In which order do the seats come back?

```js run
const seats = { vip: 'Mia', 12: 'Asha', 3: 'Ravi', 1: 'Ben' }
console.log(Object.keys(seats).join(' '))

seats.door = 'Sam'
seats[2] = 'Zoe'
console.log(Object.keys(seats).join(' '))

const map = new Map([
  ['vip', 'Mia'],
  [12, 'Asha'],
  [3, 'Ravi'],
])
console.log([...map.keys()].join(' '))
```

```console
1 3 12 vip
1 2 3 12 vip door
vip 12 3
```

```traps
vip 12 3 1
vip 12 3 1 door 2
3 12 vip
```

An object sorts its keys, but only some of them. Keys that look like whole numbers come first, from small to large. Then all other keys follow in the order in which somebody added them.

It bites when a server sends a sorted list as an object with ids as keys: `{ "12": …, "3": … }`. The order of the server is lost as soon as the browser has read it. No setting brings it back.

A `Map` keeps the order in which things were added, for every key. It also keeps the number 12 a number, while an object turns every key into a text.

### And then they ask: what should the server send instead?

An array. It is the only shape in JSON that promises an order. If I also need to look things up by id, I build a `Map` from it.

# Promises

## Two chains that lose something

[then](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then)

What arrives at the end of these two chains?

```js run
Promise.resolve('idli')
  .then((dish) => { dish.toUpperCase() })
  .then((dish) => console.log('first:', dish))

Promise.resolve('idli')
  .then('dosa')
  .then((dish) => console.log('second:', dish))
```

```console
first: undefined
second: idli
```

```traps
first: IDLI
first: idli
second: dosa
second: undefined
```

A `then` passes on what its function **returns**. In the first chain there are braces and no `return`, so the function returns nothing, and `undefined` travels on. Without the braces it would work: `(dish) => dish.toUpperCase()`.

The second chain gives `then` a text and not a function. JavaScript does not complain. It ignores the text and passes the old value on, as if this line were not there.

Both mistakes are silent. The first one is the most common bug with promises, and it is worse if the lost thing is a promise: then the chain does not wait for it either.

### And then they ask: how do you make sure that it does not happen?

With `async` and `await` there is hardly a chain to break. For the rest there are linter rules, such as `array-callback-return` for arrays and `promise/always-return` for promises. And TypeScript sees that `dish` is suddenly `void`.

## Who catches it?

[Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises#error_handling)

```js run
const load = () => Promise.resolve(['idli'])
const show = (menu) => {
  throw new Error(`no room for ${menu[0]}`)
}

load()
  .then(show, () => console.log('caught next to it'))
  .catch((error) =>
    console.log('caught below:', error.message),
  )
  .then(() => console.log('goes on'))
```

```console
caught below: no room for idli
goes on
```

```traps
caught next to it
Uncaught (in promise) Error: no room for idli
(nothing)
```

The two functions of one `then` are a fork, not a safety net. Exactly one of them runs. Loading has worked, so `show` runs, and its neighbour is out of the game. The error of `show` goes to the next `catch` below.

After a `catch`, the chain is healthy again. Whatever it returns goes to the next `then`. That is good if the problem is solved, and dangerous if somebody has only written it into the console: the code below goes on without a menu.

### And then they ask: when do you use the second argument of `then`?

When I want to treat only the failed request, and not a bug in my own code that shows the result. With `catch` at the end I cannot tell the two apart.

## The payment that went through

[Unhandled rejections](https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event)

The card is declined. What does the customer read?

```js run
async function pay() {
  throw new Error('card declined')
}

function checkout() {
  try {
    pay()
    console.log('paid')
  } catch {
    console.log('sorry, try again')
  }
}

checkout()
```

```console
paid
Uncaught (in promise) Error: card declined
```

```traps
sorry, try again
(nothing)
```

An `async` function never throws at its caller. It always returns a promise, and the error is inside. Nobody looks at this promise, so `try` sees no problem, and the customer reads "paid".

`await pay()` opens the promise, and then `catch` works. `checkout` has to be `async` for that, and its caller has to wait, too.

A forgotten `await` is easy to miss in a review, because everything works as long as nothing fails.

### And then they ask: is there a difference between `return pay()` and `return await pay()` inside of `try`?

Yes. Without `await` the promise leaves the function before it has failed, so the `catch` next to it never sees the error. Inside of `try`, the `await` is not superfluous.

## One of three requests fails

[Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)

```js run
const load = (name, ms, works = true) =>
  new Promise((done, fail) => {
    setTimeout(() => {
      console.log(name, works ? 'arrives' : 'fails')
      if (works) done(name)
      else fail(new Error(name))
    }, ms)
  })

Promise.all([
  load('menu', 60),
  load('prices', 20, false),
  load('photos', 40),
])
  .then(() => console.log('the page is ready'))
  .catch((error) =>
    console.log('no page without', error.message),
  )
```

```console
prices fails
no page without prices
photos arrives
menu arrives
```

```traps
the page is ready
(nothing)
```

`Promise.all` gives up with the first failure and does not wait for the others. But it cannot stop them. The photos and the menu still arrive, and nobody wants them any more.

So the customer sees an error, although two of three parts are there. If a page can live without its photos, `Promise.allSettled` fits better: it waits for all of them and tells you for each one whether it worked.

### And then they ask: how do you really stop the other requests?

With an `AbortController`. All requests get the same `signal`, and in the `catch` I call `abort()`. That saves data on a phone and work on the server.

## The kitchen closes too early

[forEach](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)

Two orders are cooked, and the kitchen closes. In which order?

```js run
const cook = (dish, ms) =>
  new Promise((done) => {
    setTimeout(() => {
      console.log(`${dish} is ready`)
      done()
    }, ms)
  })

async function evening() {
  const orders = [['curry', 40], ['salad', 20]]
  orders.forEach(async ([dish, ms]) => {
    await cook(dish, ms)
  })
  console.log('the kitchen closes')
}

evening()
```

```console
the kitchen closes
salad is ready
curry is ready
```

`forEach` calls its function for every order and throws the result away. Here the results are promises, so nobody waits for them. The `await` stops only the small function around it, and not `evening`.

It also starts both orders at once. That is why the salad is ready before the curry.

A loop with `for (const [dish, ms] of orders) await cook(dish, ms)` cooks one after the other and then closes. `await Promise.all(orders.map(…))` cooks all at once and then closes. Which one is right is a question for the kitchen, but both of them wait.

### And then they ask: there are 5,000 orders. Which of the two do you take?

Neither. One after the other takes for ever, and all at once is too much for the browser and the server. I run a few at the same time, for example six, and start the next one whenever one is finished.

# The event loop

## The kitchen and the waiter

[async and await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)

```js run
async function kitchen() {
  console.log('the kitchen opens')
  await waiter()
  console.log('the kitchen cooks')
}

async function waiter() {
  console.log('the waiter comes')
}

kitchen()
console.log('the first guest')
Promise.resolve().then(() => console.log('the second guest'))
console.log('the third guest')
```

```console
the kitchen opens
the waiter comes
the first guest
the third guest
the kitchen cooks
the second guest
```

An `async` function starts like any other, at once and without waiting. So the kitchen opens and the waiter comes before the first guest.

At `await` the function steps aside, even if there is nothing to wait for. The rest of it goes into a queue, the queue of **microtasks**, and the script goes on to its end. Then the queue is worked off in order: first the rest of the kitchen, then the second guest, who came later.

### And then they ask: does `await` make a function slower?

Hardly. It costs a tiny break. What makes pages slow is `await` in a row for things that do not need each other. Two requests of 300 milliseconds take 600 then, and 300 with `Promise.all`.

## Timers and promises take turns

[Microtasks](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide)

```js run
setTimeout(() => console.log('timer 1'))

Promise.resolve().then(() => {
  console.log('promise 1')
  setTimeout(() => console.log('timer 2'))
  Promise.resolve().then(() => console.log('promise 2'))
})

setTimeout(() => {
  console.log('timer 3')
  Promise.resolve().then(() => console.log('promise 3'))
})

console.log('script')
```

```console
script
promise 1
promise 2
timer 1
timer 3
promise 3
timer 2
```

There are two queues, and they have different rules.

- **Promises** go into the queue of microtasks. After every piece of work, the browser empties it completely, also of everything that is added in the meantime. So promise 2 comes before every timer.
- **Timers** go into the queue of tasks. The browser takes one, and then it looks after the microtasks again. That is why promise 3 slips in between timer 3 and timer 2.

Timer 2 was started last, so it is last in its queue.

### And then they ask: what happens if a microtask always adds another one?

Then the queue never gets empty. No timer runs, no click arrives, and the page freezes, exactly as in an endless loop. With `setTimeout` instead, the page would stay usable.

## Two timers, both too late

[Why a timer takes longer](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#reasons_for_longer_delays_than_specified)

A loop needs 80 milliseconds. When do the two timers run?

```js run
const start = Date.now()
const now = () =>
  Date.now() - start < 80 ? 'on time' : 'too late'

setTimeout(() => console.log('20 ms:', now()), 20)
setTimeout(() => console.log('10 ms:', now()), 10)
Promise.resolve().then(() => console.log('promise:', now()))

while (Date.now() - start < 80) {
  // the page calculates something
}
console.log('script:', now())
```

```console
script: too late
promise: too late
10 ms: too late
20 ms: too late
```

```traps
promise: on time
10 ms: on time
20 ms: on time
```

The number in `setTimeout` is a minimum and not an appointment. After ten milliseconds the timer may run, but it needs a free moment. The loop does not give it one for 80 milliseconds.

Afterwards the promise comes first, as always. Then the two timers run in the order in which they were due, and not in the order in which they were written.

The same goes for a click. If a page calculates for 80 milliseconds, every click waits that long, and people feel it.

### And then they ask: how do you count seconds correctly, then?

I never add up timers. I save the time at the start, and each time a timer runs, I calculate the difference with `Date.now()` or `performance.now()`. Then a late timer corrects itself.

## A click from code

[click()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/click)

```js run
const button = document.createElement('button')

button.addEventListener('click', () => {
  console.log('listener 1')
  Promise.resolve().then(() => console.log('promise 1'))
})
button.addEventListener('click', () => {
  console.log('listener 2')
  Promise.resolve().then(() => console.log('promise 2'))
})

button.click()
console.log('the script goes on')
```

```console
listener 1
listener 2
the script goes on
promise 1
promise 2
```

`button.click()` is an ordinary function call. It runs both listeners at once and then returns. The whole time the script is still at work, so the promises have to wait until it is finished.

If a person clicks the same button, the order is different: listener 1, promise 1, listener 2, promise 2. Then no script is waiting below the listeners, and after each of them the browser empties the queue of microtasks.

So a test that calls `click()` can see another order than your users do.

### And then they ask: how do you write a test that clicks like a person?

With a tool that drives a real browser, such as Playwright. It sends the click from outside, as the mouse does. For most tests the difference does not matter. For a bug that depends on the order, it is everything.

## A promise inside a promise

[Resolving with a promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then#return_value)

```js run
Promise.resolve()
  .then(() => Promise.resolve('menu'))
  .then((text) => console.log(text))

Promise.resolve()
  .then(() => console.log('one'))
  .then(() => console.log('two'))
  .then(() => console.log('three'))
  .then(() => console.log('four'))
```

```console
one
two
three
menu
four
```

Both chains take turns, one step each. If the first function returned the plain text, "menu" would come right after "one".

But it returns a promise, and that has to be opened first. JavaScript asks it for its value in a step of its own, and the answer comes back in one more. These two extra steps are the time in which "two" and "three" appear.

Nobody should build on this, and hardly anybody knows it by heart. What one should take from it: between two chains there is no order that you can rely on. If one thing has to happen before another, write it down with `await`.

### And then they ask: is `return await promise` slower than `return promise`?

No. In an `async` function it is even a little faster, because `await` opens the promise in one step, and a returned promise needs two. Both are far too fast to matter. What counts is that `await` lets a `catch` in the same function work.
