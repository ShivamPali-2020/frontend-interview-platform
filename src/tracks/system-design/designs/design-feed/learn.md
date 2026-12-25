# The feed without an end

A list that never stops sounds easy: when somebody reaches the end, load more. Then the list moves while people read it, the page grows until the phone gets warm, and a heart that somebody tapped goes out again. This design is about large lists of things that change.

## The call

An app for people who watch birds calls you. “Everybody posts photos, and people love to scroll. But after ten minutes the app gets slow, and sometimes it closes. Many say that they see the same kingfisher again and again. And when they go back from a photo, they are at the very top.”

Three complaints, and three different reasons. That is typical. Write them down one below the other, before you look for a solution.

## Ask: how long, how new, and what must not get lost?

| You ask | They say | So |
| --- | --- | --- |
| How long do people scroll? | Often twenty minutes | The page must not grow with the time |
| In which order do the posts come? | The newest first | The list moves while somebody reads it |
| Should new posts appear by themselves? | No. Tell people, but let them read | A small button, “3 new posts” |
| What must never happen? | Losing the place in the list | Going back needs the list and its position |
| What can people do with a post? | Like it, open it, comment | The same post appears on several pages |

“In which order” is the question that most people forget. If a computer sorts the feed for each person, the order can change with every request. Then a place in the list is even harder to describe.

## Count: what grows?

Somebody who scrolls past two posts in a second sees 1,200 posts in ten minutes.

- **Data:** a post without its photo is about 1 kB of text. 1,200 of them are 1.2 MB. That is no problem.
- **Elements:** a post has perhaps 25 of them. 1,200 posts are 30,000 elements. Lighthouse warns above 800, and calls more than 1,400 an error.
- **Photos:** in memory, a photo is not as small as its file. It needs four bytes for each pixel. With 1080 by 1080 pixels, that is 4.7 MB for a single one.

So keep the data, and get rid of the elements and the photos. That is the whole idea of this design.

## Draw: the big picture

[picture]

- **Window.** The few posts that are on the screen. Only they are elements of the page.
- **Feed client.** Asks for more in time, and remembers where the list goes on.
- **Post store.** Every post once, by its id. The list is only a row of ids.
- **Feed service.** Knows the order, and gives out a few posts at a time.
- **Photo CDN.** Photos in the right size.
- **News line.** Says that there are new posts, but does not push them into the list.

## Follow: the thumb comes close to the end

1. The window shows posts 21 to 24. The client has data until number 30.
2. The thumb moves on. When only eight posts are left, the client asks for more. It does not wait for the end.
3. `GET /feed?limit=10&after=p_8841`: ten posts, and they begin after this one.
4. The store takes the posts. One that it already knows gets fresh data, but no second place.
5. The window moves down. The posts above it leave the page, and an empty space of the same height stays.

```ts
type Post = { id: string; bird: string; photo: { src: string; width: number; height: number }; likes: number; liked: boolean }
// GET /feed?limit=10&after=…
type Answer = { posts: Post[]; next?: string }  // without `next`, this is the end

type Store = {
  posts: Record<string, Post>  // every post once
  order: string[]              // only ids
  next?: string
}
```

Look at the photo: the server also sends its width and its height. So the page knows how much place it needs before the photo is there, and nothing jumps.

## Dig: page 2 is not a place

The first idea of almost everybody is `?page=2`, or “ten posts from number 10 on”. That works for a printed book. Here, somebody posts a new bird while you read page 1:

```js run
const server = ['Kingfisher', 'Sunbird', 'Hoopoe', 'Bulbul', 'Drongo', 'Barbet']

const byNumber = (from) => server.slice(from, from + 3)
const after = (bird) => server.slice(server.indexOf(bird) + 1).slice(0, 3)

const first = byNumber(0)
console.log('page 1:', first.join(', '))

// While you read, somebody posts a new one.
server.unshift('Hornbill')

console.log('from number 3 on:', byNumber(3).join(', '))
console.log(`after ${first.at(-1)}:`, after(first.at(-1)).join(', '))

document.querySelector('#root').innerHTML = `
  <p>Page 1: ${first.join(', ')}</p>
  <p>From number 3 on: ${byNumber(3).join(', ')}</p>
  <p>After ${first.at(-1)}: ${after(first.at(-1)).join(', ')}</p>`
```

Everything has moved down by one, so the Hoopoe comes again. If a post is deleted instead, one is missing, and nobody ever finds out.

A **cursor** says “after this post”. New posts at the top do not matter to it. For the server, it is also less work: it can jump to a post with an index, but it has to count its way to number 100,000. What you give up is the number: there is no “page 7 of 20”. A feed does not need it. A table in an office does.

## Dig: ten thousand posts, ten on the page

A **virtual list** only creates the elements that are on the screen, and a few above and below them. For all others there is one empty space with the right height.

| | It costs |
| --- | --- |
| All posts stay in the page | It gets slower with every minute |
| `content-visibility: auto` in CSS | One line. The browser skips the work for posts out of sight, but the elements stay |
| A virtual list | More code. You need to know or measure the height of every post, and the search of the browser no longer finds posts that are away |

Begin with the line of CSS if a list has a few hundred entries. For a feed without an end, you need a virtual list. In [[virtual-list]] you can build one.

## Dig: a heart that answers at once

Nobody wants to wait for a heart. So show it first, and tell the server afterwards. That is an **optimistic update**. Three things belong to it:

- If the server says no, take it back, and say so.
- The same post can be in the feed, on its own page and on a profile. If all of them read it from one store, one change is enough.
- An answer that was asked **before** the tap does not know about it. If it arrives afterwards, it must not put out the heart.

## Break: what can go wrong

- **Going back leads to the top.** Keep the store when somebody opens a photo. When they return, show the same ids at the same height.
- **A request for more fails.** The list stays. At its end stands a button “Try again”, and not a spinner that turns for ever.
- **New posts push the list down while somebody reads.** Never add something above the reader without being asked. Show “3 new posts”.
- **Somebody uses a screen reader or only the keyboard.** The list has the role `feed`, and every post is an `article` that can get the focus. The footer needs another place, because nobody ever reaches the end.
- **People scroll longer than they want to.** That is a decision, too. “You have seen everything since yesterday” is a good end.

## Close: what you gave up

| Decision | It costs | I would change it if |
| --- | --- | --- |
| A cursor, not page numbers | Nobody can jump to page 7 | it were a table that people search |
| Only what is visible is in the page | More code, and `Ctrl+F` finds less | lists had at most a few hundred entries |
| Hearts change before the server knows | Sometimes one goes out again | it were money, and not a heart |
| New posts wait behind a button | The feed is a little old | it were a live score |

## Words to know

- **Cursor:** a mark for a place in a list, “after this post”. The server makes it, and the page only sends it back.
- **Offset:** a place as a number, “from 20 on”. It breaks when the list moves.
- **Virtual list:** only what one can see becomes an element.
- **Normalised:** every thing is saved once, by its id, and lists contain only ids.
- **Optimistic update:** the page shows the result before the server has agreed.
- **Overscan:** the few posts above and below the window that are kept ready.

## Say it in one minute

“What grows in a feed is the page, not the data. So I keep all posts in a store, each one once by its id, and only the few that are visible become elements. The list asks for more while there are still some posts left, with a cursor, because numbers break as soon as somebody posts something new. Photos come with their size, so nothing jumps. A heart changes at once, and goes back if the server refuses. New posts wait behind a button, so nobody loses the place. And when somebody comes back from a photo, the store and the position are still there.”
