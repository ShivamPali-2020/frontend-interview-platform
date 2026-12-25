Every question has a title, under which the answer is saved, a page to read more, the page and its CSS, the pictures to choose
from, and why. The first picture is the real one, and the code below it is true only there. The others get some more CSS, so that
they look like a common mistake. `docs/content.md` explains the format, and `pictures.test.ts` draws all of them in Chrome.

# The cascade

## Three rules for one button

[Specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity)

```html
<button id="pay" class="pay">Pay</button>
```

```css
:where(#pay) { background: gold }
.pay { background: tomato }
button { background: skyblue }

button {
  padding: 20px 50px;
  border: 3px solid;
  font: inherit;
}
```

```right The button is red
look('#pay', 'background-color') === 'rgb(255, 99, 71)'
```

```wrong The button is yellow
#pay { background: gold }
```

```wrong The button is blue
#pay { background: skyblue }
```

An id is stronger than a class, and a class is stronger than the name of an element. But whatever stands inside of `:where()` counts **nothing**. So the first rule is the weakest one here, although it names the id. The class wins, and the order of the lines does not matter, because the order only decides between equals.

Its sister `:is()` works differently. It counts as much as its strongest part, so `:is(#pay)` would make the button yellow.

### And then they ask: what is a rule without any weight good for?

For defaults. A library that writes its styles with `:where(.button)` lets everybody change them with one plain class, without a fight and without `!important`.

## A library in a layer

[@layer](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer)

```html
<button id="order" class="button">Order</button>
```

```css
@layer library {
  #order.button {
    background: tomato;
    border-radius: 0 !important;
  }
}
.button {
  background: gold;
  border-radius: 99px !important;
}

button {
  padding: 20px 50px;
  border: 3px solid;
  font: inherit;
}
```

```right Yellow, with sharp corners
look('#order', 'background-color') === 'rgb(255, 215, 0)' && look('#order', 'border-top-left-radius') === '0px'
```

```wrong Yellow, with round corners
@layer library { #order.button { border-radius: 99px !important } }
```

```wrong Red, with sharp corners
#order.button { background: tomato }
```

```wrong Red, with round corners
@layer library { #order.button { border-radius: 99px !important } }
#order.button { background: tomato }
```

Layers are compared **before** specificity. Everything outside of a layer beats everything inside of one. So one small class wins against an id and a class, and the button is yellow. That is the point of layers: a library cannot shout louder than you.

With `!important` the order turns around. Now the layer wins against the code outside. It looks like a trap, but it has a reason: if a layer says that something is really important, such as a reset that must hold, then no later rule may take it away by accident.

### And then they ask: how do you sort the layers of a page?

In the first line of the CSS: `@layer reset, library, components, utilities`. The last one is the strongest. From then on it does not matter in which order the files arrive.

## Important, but only inherited

[Inheritance](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance)

The paragraph has a colour with `!important`. Which colours do you see?

```html
<p class="note">Your order is <strong>ready</strong> now.</p>
```

```css
.note { color: crimson !important }
strong { color: seagreen }

.note { font-size: 26px }
```

```right Red text, only “ready” is green
look('.note', 'color') === 'rgb(220, 20, 60)' && look('strong', 'color') === 'rgb(46, 139, 87)'
```

```wrong Everything is red
.note strong { color: crimson }
```

```wrong Everything is green
.note.note { color: seagreen !important }
```

`!important` helps a rule to win on **its own element**. Here that is the paragraph. The word "ready" is another element, and it only inherits the colour. An inherited value is what an element gets if no rule speaks to it. The weakest rule in the world is stronger than that.

`strong` is such a rule. It speaks to the word directly, so there is no contest at all.

### And then they ask: the text of a button does not take the font of the page. Is that the same thing?

Yes. The browser brings a small stylesheet of its own, and it sets a font for buttons and fields. This rule speaks to the button directly and beats what it would inherit. That is why most resets say `button, input { font: inherit }`.

## A variable without a unit

[Invalid variables](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)

The padding comes from a variable. How much space is around the text?

```html
<div class="card">Table for two</div>
```

```css
:root { --space: 24 }

.card {
  padding: 12px;
  padding: var(--space);
}

.card {
  background: gold;
  border: 3px solid;
  width: fit-content;
  font-size: 24px;
}
```

```right No space around the text
look('.card', 'padding-left') === '0px'
```

```wrong A little space, 12 pixels
.card { padding: 12px }
```

```wrong Much space, 24 pixels
.card { padding: 24px }
```

Usually the browser throws away a line that it does not understand, and the line before it stays. That is how old browsers survive new CSS.

With `var()` this does not work. When the browser reads the file, it cannot know what will be in the variable, so it keeps the line and forgets the one before. Only later it finds that `padding: 24` makes no sense. Then it is too late to go back, and the property behaves as if nobody had set it. For a padding that is 0.

The repair is a unit in the variable, or `calc(var(--space) * 1px)`.

### And then they ask: does `var(--space, 12px)` help?

Not here. The second value is only used if the variable does not exist. This one exists, and it is wrong. With `@property` you can say that a variable has to be a length. Then the browser refuses the 24 and takes the initial value that you have given.

# Sizes

## 100 % and a little more

[box-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-sizing)

The field has a width of 100 %. How wide is it in its card?

```html
<div class="card">
  <div class="field">Your name</div>
</div>
```

```css
.card { width: 200px; border: 3px solid; padding: 12px 0 }

.field {
  width: 100%;
  padding: 10px 20px;
  background: gold;
}
```

```right The field sticks out on the right
box('.field').right > box('.card').right + 20
```

```wrong The field fills the card exactly
.field { box-sizing: border-box }
```

```wrong The field is narrower than the card
.field { box-sizing: border-box; width: 80% }
```

`width` means the width of the **content**, if you say nothing else. So the content is as wide as the card, 200 pixels, and the padding comes on top: 240.

With `box-sizing: border-box`, `width` includes padding and border, and that is what people mean. That is why nearly every page begins with `*, ::before, ::after { box-sizing: border-box }`.

An ordinary block does not need `width: 100%` at all. Left alone, it is as wide as its parent, padding included.

### And then they ask: does the margin count as well?

Never, not even with `border-box`. A block with `width: 100%` and a margin of 10 pixels sticks out again.

## 100 % of what?

[height in percent](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/height)

The yellow box has a height of 100 %. How high is it?

```html
<div class="panel">
  <div class="fill">Hello</div>
</div>
```

```css
.panel { min-height: 140px; border: 3px solid }

.fill {
  height: 100%;
  background: gold;
}
```

```right The yellow box is as high as its text
box('.fill').height < 40
```

```wrong The yellow box fills the panel
.panel { height: 140px }
```

```wrong The yellow box fills the whole window
.panel { height: 172px; min-height: 0 }
```

A height in percent needs a parent whose height is **known**. The panel has only a smallest height, and its real one depends on what is inside. That would be a circle: the child waits for the parent, and the parent for the child. So the browser ignores the 100 % and takes `auto`.

A width does not have this problem, because it comes from the outside to the inside, and a height from the inside to the outside.

If the panel becomes `display: grid`, the child fills it by itself. Grid and flexbox stretch their children, and nobody has to calculate.

### And then they ask: why does `html, body { height: 100% }` stand in so many old pages?

Because each step needs one: the window knows its height, `html` takes it, then `body`, then the page. Today one line at the right place is enough: `min-height: 100dvh`.

## The title whose lines touch

[line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/line-height)

The title is much bigger than the text. How much room do its lines get?

```html
<article class="card">
  <h1>Fresh lunch, every day</h1>
  <p>Cooked next door.</p>
</article>
```

```css
.card { font-size: 14px; line-height: 1.5em }

h1 { font-size: 44px; margin: 0 }
.card { width: 260px; background: gold; padding: 4px 10px }
p { margin: 4px 0 0 }
```

```right The lines of the title overlap
box('h1').height < 80 && look('h1', 'font-size') === '44px'
```

```wrong The lines of the title have room
h1 { line-height: 1.5 }
```

```wrong The title has a single line
h1 { font-size: 21px }
```

A child does not inherit "1.5em". It inherits the **result**. 1.5 times 14 pixels is 21 pixels, and that is what arrives at the title, although its letters are 44 pixels high.

Without a unit, the number itself is inherited: `line-height: 1.5`. Then every element multiplies it with its own size of letters, and the title gets 66 pixels.

This is the reason why nobody writes a unit at `line-height`.

### And then they ask: is it the same with `font-size: 0.9em` in a list inside of a list?

It is a cousin of it. The result is inherited there, too, and every level multiplies again: 0.9, then 0.81, then 0.73. The text gets smaller from level to level. With `rem` every level looks at the root, and nothing adds up.

# Margins

## Two margins meet

[Collapsing margins](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing)

```html
<div class="first">Thali</div>
<div class="second">Idli</div>
```

```css
.first { margin-bottom: 50px }
.second { margin-top: 30px }

div { background: gold; border: 3px solid; padding: 8px }
```

```right The gap is as big as the larger margin, 50 pixels
Math.round(box('.second').top - box('.first').bottom) === 50
```

```wrong The gap is as big as both together, 80 pixels
.first { margin-bottom: 80px }
```

```wrong The gap is as big as the smaller margin, 30 pixels
.first { margin-bottom: 30px }
```

Margins above and below **collapse**: where two of them meet, only the larger one counts. The idea comes from printed text. Two paragraphs should have the distance of one paragraph between them, and not twice as much.

It only happens in the normal flow, and only from top to bottom. Between children of a flexbox or a grid, and to the left and right, margins are always added.

### And then they ask: how do you avoid thinking about it?

With `gap` on the parent, in a grid or a flexbox. Then the distance belongs to the list and not to its items, and there is none too many at the end.

## The margin that leaves its card

[Collapsing margins](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing)

The title has a margin of 50 pixels at the top. Where is the gap?

```html
<div class="top">Menu</div>
<div class="card">
  <h2>Today</h2>
</div>
```

```css
h2 { margin: 50px 0 0 }

.top { background: skyblue; padding: 8px }
.card { background: gold }
h2 { font-size: 26px }
```

```right The gap is above the yellow card
Math.round(box('.card').top - box('.top').bottom) === 50 && box('h2').top === box('.card').top
```

```wrong The gap is inside the yellow card
.card { display: flow-root }
```

```wrong There is no gap
h2 { margin: 0 }
```

The margin of the title touches the upper edge of the card, and nothing stands between the two, no padding and no border. So the margins of parent and child collapse into one, and it lies **outside** of the card.

One pixel of padding or a border would keep the margin inside. The honest way is `display: flow-root` for the card: it says that this box looks after its own content. A flexbox or a grid does the same.

### And then they ask: where do you notice this in a real page?

When a white stripe appears above the header, and nobody finds the element that makes it. It is the margin of the first title in the page, which has fallen through all its parents.

## auto on all sides

[margin](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/margin)

```html
<div class="room">
  <div class="table">Table</div>
</div>
```

```css
.room { height: 150px; border: 3px solid }

.table {
  width: 90px;
  margin: auto;
}

.table {
  background: gold;
  padding: 10px 0;
  text-align: center;
}
```

```right In the middle, but at the top
Math.abs((box('.table').left + box('.table').right - box('.room').left - box('.room').right) / 2) < 1 && box('.table').top - box('.room').top < 5
```

```wrong In the middle of the room
.room { display: grid }
```

```wrong In the corner at the top left
.table { margin: 0 }
```

In the normal flow, `auto` shares the free space to the left and right. Above and below it means **zero**. The flow only puts one box below the other and never shares the height, even if the room has one.

A grid or a flexbox does share it. There, `margin: auto` takes all the free space on every side, and the table stands exactly in the middle.

### And then they ask: what do you write to centre something?

On the parent: `display: grid; place-items: center`. It works without knowing the size of the child. If only the height matters, `align-content: center` is enough, and today that works in an ordinary block, too. `margin: auto` on the child is good if one of several children should stand apart.

# Flexbox

## Two equal columns

[flex](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex)

```html
<div class="row">
  <div class="a">Extraordinarily</div>
  <div class="b">Hi</div>
</div>
```

```css
.row { display: flex; width: 220px }
.a, .b { flex: 1 }

.a { background: gold }
.b { background: skyblue }
.row { border: 3px solid; font-size: 22px }
```

```right The yellow column is wider, as wide as its word
box('.a').width > box('.b').width + 30 && Math.round(box('.b').right) <= Math.round(box('.row').right)
```

```wrong Both are equal, and the word runs into the blue one
.a, .b { min-width: 0 }
```

```wrong Both are equal, and the blue one sticks out
.a, .b { flex: 0 0 160px }
```

`flex: 1` says: start at zero, and share the room in equal parts. But every child of a flexbox has a hidden smallest width, `min-width: auto`. It does not get narrower than its longest word. So the yellow column takes what it needs, and the blue one gets the rest.

With `min-width: 0` you allow it to be narrower. Then the columns are equal, and you have to say what happens to the word: `overflow-wrap: anywhere`, or an ellipsis.

This is the most common reason for a flexbox that is wider than its page. A long address or a `<pre>` is enough.

### And then they ask: does a grid with `1fr 1fr` do better?

No, it has the same smallest width. `minmax(0, 1fr)` is the way to say: really equal.

## Who gets the rest?

[flex-grow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex-grow)

```html
<nav>
  <a>Menu</a>
  <a>Your last orders</a>
</nav>
```

```css
nav { display: flex }
a { flex-grow: 1 }

a {
  background: gold;
  border: 3px solid;
  padding: 10px 0;
  text-align: center;
}
```

```right The long one is wider, and they fill the row
box('a:last-child').width > box('a:first-child').width + 40 && box('a:last-child').right > box('nav').right - 1
```

```wrong Both are equally wide
a { flex-basis: 0 }
```

```wrong The long one is wider, and the row has free space
a { flex-grow: 0; padding: 10px 6px }
```

`flex-grow` does not share the row. It shares **what is left**. First each link gets the width of its own text. Only then both get the same part of the rest. So the longer one stays longer.

If they should be equal, the beginning has to be the same: `flex-basis: 0`. The short form `flex: 1` does exactly that, although `flex-basis` alone begins with `auto`.

### And then they ask: what is `flex: auto`, then?

Grow and shrink, but start from the content: `1 1 auto`. That is what you see here. For tabs with texts of very different length it often looks better than equal ones.

## The face in the row

[align-items](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/align-items)

```html
<div class="row">
  <div class="face"></div>
  <p>
    Asha has cooked for the whole street since 2019,
    and nobody has ever complained.
  </p>
</div>
```

```css
.row { display: flex; gap: 12px }

.face {
  flex-shrink: 0;
  width: 56px;
  aspect-ratio: 1;
  border-radius: 50%;
}

.face { background: gold; border: 3px solid }
p { margin: 0; font-size: 20px }
```

```right An egg, as high as the text
box('.face').height > box('.face').width + 30 && Math.abs(box('.face').height - box('p').height) < 2
```

```wrong A circle at the top
.face { align-self: flex-start }
```

```wrong A circle in the middle
.face { align-self: center }
```

The children of a flexbox are **stretched**: each one gets the height of the row, unless it has a height of its own. That is useful for cards. For a face it is not.

`aspect-ratio` only helps as long as one side is open. Here the width is given by you and the height by the row, so nothing is left to calculate, and the ratio is ignored.

One line repairs it: `align-items: center` on the row, or `align-self: flex-start` on the face.

### And then they ask: does it happen to an `<img>` as well?

Yes, and there it is worse, because the picture itself is pulled long. `height: auto` does not help, because that is what makes it stretch. `object-fit: cover` hides the damage, but the face still has the wrong shape.

# Grid and gaps

## Two dishes in a grid for many

[repeat()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat)

```html
<div class="menu">
  <div>Idli</div>
  <div>Dosa</div>
</div>
```

```css
.menu {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: 8px;
}

.menu { border: 3px solid; padding: 8px }
.menu div {
  background: gold;
  padding: 24px 0;
  text-align: center;
}
```

```right Two small cards, and free space on the right
box('.menu div:last-child').right < box('.menu').right - 100
```

```wrong Two wide cards that fill the row
.menu { grid-template-columns: repeat(auto-fit, minmax(60px, 1fr)) }
```

```wrong Two cards below each other
.menu { grid-template-columns: 1fr }
```

`auto-fill` puts as many columns into the row as fit, also **empty** ones. Four columns fit here, two of them stay empty, and `1fr` shares the room between all four.

`auto-fit` does the same and then closes the empty columns. Their room goes to the two dishes, and they become wide.

Both look the same as soon as the row is full. So the difference often appears only when a customer has two products and not twenty.

### And then they ask: which one do you take?

`auto-fill` for a list that grows, because a card keeps its size, whatever the number is. `auto-fit` for a few parts that should always fill the row, such as three offers on a start page.

## The wide dish

[grid-auto-flow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-auto-flow)

```html
<div class="menu">
  <div>1</div>
  <div>2</div>
  <div class="wide">3</div>
  <div>4</div>
</div>
```

```css
.menu {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.wide { grid-column: span 2 }

.menu div {
  background: gold;
  border: 3px solid;
  padding: 16px 0;
  text-align: center;
}
```

```right A hole after 2, and 4 stands next to the wide one
Math.round(box('.wide').left) === Math.round(box('.menu div').left) && Math.round(box('.menu div:last-child').top) === Math.round(box('.wide').top)
```

```wrong No hole, 4 has moved up behind 2
.menu { grid-auto-flow: dense }
```

```wrong No hole, the third one is only one column wide
.wide { grid-column: auto }
```

A grid places its children one after the other and never looks back. The wide dish does not fit behind 2, so it begins a new row. Dish 4 follows it, and the hole stays.

With `grid-auto-flow: dense` the grid goes back and fills holes with whatever fits. It looks tidy, but the order on the screen is now a different one than in the code. Whoever moves through the page with the Tab key, or listens to it, still gets the old order.

### And then they ask: when is `dense` right?

For a wall of photos, where the order means nothing. Never for a list that somebody reads or works through.

## Two halves and a gap

[gap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/gap)

Each child is half as wide as the row. Where do they stand?

```html
<div class="row">
  <div>Lunch</div>
  <div>Dinner</div>
</div>
```

```css
.row { display: flex; flex-wrap: wrap; gap: 10px }
.row div { width: 50% }

.row { border: 3px solid }
.row div {
  background: gold;
  padding: 24px 0;
  text-align: center;
}
```

```right Below each other, each half as wide as the row
box('.row div:last-child').top >= box('.row div').bottom && box('.row div').width < box('.row').width * 0.6
```

```wrong Side by side
.row { flex-wrap: nowrap }
```

```wrong Below each other, each as wide as the row
.row div { width: 100% }
```

Half and half are the whole row, and then there is the gap. Together that is ten pixels too many. Usually the children would shrink a little. But `flex-wrap: wrap` allows a second line, and a flexbox breaks the line **before** it makes anything smaller.

`calc(50% - 5px)` repairs it, until somebody changes the gap. Better let the browser share what is there: a grid with `1fr 1fr`. The `fr` is calculated after the gap has been taken away.

### And then they ask: and `flex: 1 1 40%`?

That works, too. Two times 40 percent and the gap fit into the row, and then both grow. It means "at least two in a row", and on the last line a single child becomes as wide as everything.

# Position and z-index

## 9999 is not enough

[Stacking contexts](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context)

The menu has a `z-index` of 9999. What lies on top?

```html
<header>
  Shop
  <div class="menu">Cart<br>Orders<br>Help</div>
</header>
<div class="offer">Today: two for one</div>
```

```css
header { position: relative; z-index: 1 }
.menu {
  position: absolute;
  top: 40px;
  left: 20px;
  z-index: 9999;
}
.offer { position: relative; z-index: 2 }

header { background: skyblue; padding: 12px }
.menu {
  background: gold;
  border: 3px solid;
  padding: 10px 26px;
}
.offer {
  background: tomato;
  margin-top: 24px;
  padding: 20px 12px;
  text-align: right;
}
```

```right The red offer covers the menu
!onTop('.menu') && onTop('.offer')
```

```wrong The menu lies on top of the red offer
header { z-index: 3 }
```

```wrong The menu pushes the red offer down
.menu { position: static; margin-top: 10px }
```

A `z-index` only counts among neighbours in the same **stacking context**. The header has a position and a `z-index`, so it opens a context of its own. For the page, the header with everything in it is one sheet of paper with the number 1. The offer has the number 2, so it lies on top. The 9999 only decides inside of the header.

No number in the menu can change that. You have to change the header, or take the menu out of it.

### And then they ask: what else opens a stacking context, without any z-index?

`opacity` below 1, `transform`, `filter`, `position: fixed` and `sticky`, and `isolation: isolate`, which does nothing else. The last one is the honest way: a component says that its numbers are its own business. For menus and dialogs there is a better place today, the top layer: `popover` and `<dialog>` lie above everything, without a number.

## Fixed, but to what?

[Fixed positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position)

The button is fixed at the bottom right. Where do you see it?

```html
<div class="card">
  Your order
  <div class="help">?</div>
</div>
```

```css
.card { transform: rotate(-2deg) }

.help {
  position: fixed;
  right: 10px;
  bottom: 10px;
}

.card {
  width: 170px;
  height: 90px;
  background: gold;
  padding: 10px;
}
.help {
  width: 40px;
  height: 40px;
  line-height: 40px;
  background: tomato;
  border-radius: 50%;
  text-align: center;
}
```

```right The red button is in the corner of the card
Math.abs(box('.card').right - box('.help').right - 10) < 8 && Math.abs(box('.card').bottom - box('.help').bottom - 10) < 8
```

```wrong The red button is in the corner of the window
.help { right: -106px; bottom: -66px }
```

```wrong The red button is below the text
.help { position: static; margin-top: 6px }
```

`fixed` usually means fixed to the window. But an element with a `transform` becomes a small window for everything inside of it. So the button is placed in the corner of the card, and it also moves away when somebody scrolls.

`filter`, `perspective`, `backdrop-filter` and `contain: paint` do the same. It often begins with an animation: somebody adds a small `transform` to a card, and a dialog inside of it suddenly sits in the wrong place.

### And then they ask: how do you protect a dialog from this?

I do not leave it to its parents. `<dialog>` with `showModal()` and `popover` go into the top layer and are placed against the window, wherever they stand in the page. Without them, I would move the element to the end of `<body>`.

## Absolute, and nothing else

[Absolute positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position)

```html
<div class="card">
  <h2>Thali</h2>
  <span class="tag">New</span>
  <p>Rice, dal, two vegetables and a sweet.</p>
</div>
```

```css
.card { position: relative }
.tag { position: absolute }

.card { background: gold; padding: 12px }
h2, p { margin: 0 }
.tag { background: tomato; padding: 4px 14px }
```

```right The tag stays below the title and covers the text
box('.tag').top >= box('h2').bottom - 1 && box('.tag').top < box('p').bottom && Math.abs(box('p').top - box('h2').bottom) < 1
```

```wrong The tag jumps into the corner of the card
.tag { top: 0; left: 0 }
```

```wrong The tag stays, and the text begins below it
.tag { position: static; display: inline-block }
```

`position: absolute` does two things that people take for one. It takes the element out of the flow, so the text moves up as if the tag were gone. And it **allows** you to place it, with `top`, `left` and the others.

Nobody has done that here. All four are `auto`, and that means: stay where you would have been. So the tag is still below the title, and the text runs under it.

### And then they ask: is that good for anything?

Yes, for a small menu below a button. It appears exactly where it stands in the code, without a single number, and pushes nothing away. Only at the edge of the window one has to do more.

## Who cuts off the menu?

[overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow)

The card hides what does not fit. How much of the menu do you see?

```html
<div class="page">
  <div class="card">
    Your order
    <div class="menu">Repeat<br>Rate<br>Delete</div>
  </div>
</div>
```

```css
.page { position: relative }
.card { overflow: hidden; height: 50px }
.menu { position: absolute; top: 36px; left: 60px }

.card { background: skyblue; padding: 10px }
.menu {
  background: gold;
  border: 3px solid;
  padding: 8px 24px;
}
```

```right The whole menu is visible
onTop('.menu') && box('.menu').bottom > box('.card').bottom + 20
```

```wrong The menu ends at the edge of the card
.card { position: relative }
```

```wrong The card is as high as the menu
.card { height: 110px }
```

`overflow: hidden` cuts off everything inside of a box, with one exception: an absolute element whose **reference** is further out. The menu is placed against the page, because the card has no position. So it does not belong to what the card cuts off.

It is a fragile kind of luck. As soon as somebody gives the card `position: relative`, for a badge in its corner, the menu is cut off, and nobody understands why.

### And then they ask: and with `overflow: hidden` on `.page`?

Then it depends on the size of the page. `.page` is the reference of the menu, so it does cut it off, as soon as the menu is longer than the page.
