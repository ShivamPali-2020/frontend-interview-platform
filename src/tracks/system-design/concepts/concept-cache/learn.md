# Caches and a CDN

The quickest request is the one that nobody has to make. Keeping a copy is easy. The difficult part comes later, because a copy does not know that it is old. This lesson is about who keeps copies, for how long, and how you get rid of them.

## What goes wrong

A shop gets a new look. The team puts it online, opens the page, and everything is perfect. An hour later, customers write: “Your page is broken, everything stands on the left.” In the office, nobody can see it. “Please reload twice”, says the support.

The customers have the page of today and the CSS of last week. Each of them is right. They just do not belong together.

## The idea: one kind stays, the other kind asks

[picture]

Your site has two kinds of files, and they need opposite rules.

**A file with a fingerprint in its name** never changes. If its content changes, it is another file with another name. So everybody may keep it for a year.

**The page itself** cannot get a new name, because people have the old one in their links. So it has to be asked for each time. It is also the one that knows the new names of all the others.

```http
# style.7f2c.css
Cache-Control: max-age=31536000, immutable

# the page
Cache-Control: no-cache
```

`no-cache` is an unlucky name. It means: you may keep this, but ask me each time before you use it. If nobody may keep it at all, that is `no-store`.

## How it works: a question costs little

A browser with a copy does not ask for the page. It asks whether its page is still the right one:

```http
GET /shoes
If-None-Match: "a1"

304 Not Modified
```

The text in quotation marks is the **ETag**, a name for this version that your server has sent with it. The answer has no content. So it costs a trip, and hardly any kB.

Without any header, a browser may guess how long it keeps something. So always write down what you want.

## How it works: copies on the way

A **CDN** is a network of servers in many cities. The first person in a city waits for your server. Everybody after that gets a copy from close by.

```http
Cache-Control: max-age=0, s-maxage=600, stale-while-revalidate=60
```

`max-age` is for everybody who keeps a copy, and `s-maxage` only for shared places such as a CDN. With `stale-while-revalidate`, the next visitor still gets the old copy at once, while the CDN asks for a new one.

There is one large difference between the two. **You can tell a CDN to drop a page. You cannot tell a browser.** What a browser has, it keeps until the time is over. So give it a long time only for files that never change.

## How it works: whose copy is it?

A cache finds its copies by the address. If the answer also depends on something else, the first visitor decides what all the others see.

- It depends on the language: use another address for each language, or `Vary: Accept-Language`.
- It depends on the person: `private`, and then no shared cache may keep it. A letter in a shared copy is the worst thing that can happen here.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| CSS, scripts, fonts, photos | A fingerprint in the name, and a year | A build that writes the names |
| A page that is the same for all | `s-maxage` for the CDN, and drop it when it changes | Somebody has to tell the CDN, every time |
| A page about one person | `private, no-cache` | A trip for each visit |
| Something secret, such as an invoice | `no-store` | The whole way for each visit |

## Words to know

- **Fresh and stale:** a copy whose time is not over yet, and one whose time is over. A stale one can still be right.
- **Revalidate:** ask whether a copy is still right.
- **ETag:** a name for one version of a file.
- **Purge:** tell a CDN to drop something.
- **Hit:** the cache had it. The **hit rate** says how often.
- **Fingerprint:** a short text in the name that changes with the content. Also called hash.

## Say it in one minute

“I have two rules. Files with a fingerprint in their name never change, so browsers and the CDN may keep them for a year. The HTML knows these names, so it is asked for each time, and usually the answer is a 304 without content. If a page is the same for everybody, the CDN keeps it, and we drop it there when something changes. I never give a long time to something that a browser holds under a fixed name, because I cannot take it back. And what is about one person is private, so that it never lands in a shared copy.”
