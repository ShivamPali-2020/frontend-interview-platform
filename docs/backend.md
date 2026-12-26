# How the server works

Practising needs no server: exercises are files, and progress is saved in the browser. The server adds what one browser cannot do alone: sign in, have the progress on every device, practise with a partner, and get a few answers of a free AI. It never gets the key of anybody: with an AI of their own, people ask it straight from their browser ([ai.md](ai.md#who-has-the-keys)).

It is one small [Express](https://expressjs.com) app. It runs as a [Cloudflare Worker](https://developers.cloudflare.com/workers/) with the database [D1](https://developers.cloudflare.com/d1/), which is SQLite. `pnpm dev` runs the same server on your computer, with a database in `.cloudflare/`.

| File in `server/` | What it does |
| --- | --- |
| `index.ts` | The start. Everything goes to Express, except the answers of an AI and the counting of visits |
| `app.ts` | Express: who may ask, who you are, errors |
| `auth.ts` | Signing in, and who is asking |
| `codes.ts`, `pass.ts` | Sends the codes by email, and draws the email: a day pass. Its first lines say how to look at it |
| `passwords.ts`, `names.ts` | Signing in with a password, and usernames |
| `progress.ts` | Your progress, from and to your devices |
| `partners.ts` | Invitations, challenges, and the code of a partner |
| `ai.ts`, `relay.ts` | The free answers of the site ([ai.md](ai.md#the-free-answers-of-the-site)) |
| `lock.ts` | Signs, and checks signatures |
| `usage.ts` | Counts what is limited for each day |
| `desk.ts` | The front desk: numbers, messages, people, switches |
| `visits.ts` | Counts visits |
| `messages.ts` | What visitors write to the team |
| `site.ts` | What the team decided for the whole site: the switches, and the note at the entrance |
| `migrate.ts`, `migrations/` | Creates and changes the tables |
| `testing.ts` | The whole server with an empty database, for tests |

`src/lib/api.ts` has the types of what both sides say. From `src/`, the server imports only types and a few constants. It cannot import `src/lib/address.ts`: `cloudflare.config.ts` uses that file, and `pnpm dev` hides everything that belongs to this configuration. And `src/` imports nothing from the server.

## Signing in

[Better Auth](https://better-auth.com) does the work with Google, GitHub and the codes. Only the addresses in `AUTH_PATHS` are open; the library has many more.

- **One address is one person.** Google, GitHub and a code open the same account if the address is the same, in any order. It has to be confirmed on both sides, or somebody could write your address into their profile and get your account.
- **GitHub names all addresses of somebody.** If a confirmed one has an account here, that account opens (`githubUser`). Otherwise the primary address counts.
- **Another address needs "Connect"** in the profile, while you are signed in. A login that already opens another account is refused: two accounts are never merged.
- **A code** has six digits, and works for 10 minutes, once, and for three tries. Only the newest one counts. An address gets five a day, so nobody can fill the mailbox of somebody else. The database knows neither the code nor the address, only their signatures and hashes. `codes.ts` sends it itself, because the library does not tell people when an email could not be sent.
- **An account of our own begins with a code, too.** "Create an account" and "Forgot your password?" both send one first. So there is no account with an address that nobody has confirmed, and nobody can reserve the address of somebody else.
- **The browser does the slow part of a password** (`src/lib/password.ts`). It has to be slow, or a stolen database is soon an open one. But it takes about 60 ms with the usual way of the library, and a request has 10 ms for free. So the browser sends the result of 600,000 rounds, and the server saves only a signature of it with a salt of its own. The rounds have the same salt for everybody. A salt for each person would have to come from the server before the login, and would tell whether a username and an address belong together. Never change anything in `stretch`, or no password works any more. The same goes for `AUTH_SECRET`: with a new one, everybody has to use "Forgot your password?".
- **Ten wrong passwords a day** for one username or address, then only a code works. That counts also for accounts that do not exist, so the answers do not tell which ones do.
- **To set a password, you must have signed in within the last ten minutes.** Otherwise the profile asks for a code first. A new password signs out all other devices, the first one does not.
- **A username can be changed once.** `formerly` is the old one. As long as it is empty, there is a change left, and nobody else ever gets a name that stands there. Who did not choose one gets one made from their name, with the first visit (`giveUsername`).
- **Who comes with a code has no name yet.** They are `NAMELESS`, and the site asks for a name right after the code, or later on the profile.

- **We keep name, email address and picture.** Everything else that the library would save is thrown away before: the tokens of Google and GitHub, the internet address, the browser.
- **A login lasts for 60 days after the last visit.** The cookie is signed, and scripts cannot read it. Once a day, a visit renews it (`renew`).
- **`personOf` checks the cookie itself**, although the library could. Its way needs 10 ms of computing time for the first request after a pause, and that is all that is free. So we check the signature and ask the database once. A test signs in through the library and makes sure that both agree.
- **On `localhost` there is a test login** with any name, so that you can try everything without Google or GitHub. It depends on the address and does not exist on the internet. Codes work there, too: they stand in the terminal, and no email is sent.

## Saving progress on every device

The browser stays in charge. Everything is saved there first, the app never waits for the server, and without a connection nothing is missing.

1. `src/lib/changes.ts` sits below the local database. Whenever a row changes, it notes the table, the key and the time in the table `changes`, in the same transaction. So no function can forget it.
2. `src/lib/sync.ts` sends these rows: when the page opens, 30 seconds after a change, and when you leave or come back. Of all open tabs, one does it.
3. The server saves each row under `(user, kind, key)`. The table takes only JSON, but the server does not know what is inside, except for what partners need (below). **The later change wins.** A deleted row stays as an empty one, so that other devices delete it, too.
4. Every saved row gets the next number of this person (`seen`). A device remembers the last number it knows and asks for everything after it, 100 rows at a time.

What the server never saves: the résumé, the job description, and everything of an interview except its settings and its report (`isPrivate` in `changes.ts`, and `REPORT` in `db.ts`).

A browser can also have the progress of somebody else, for example after two people used it. Then nothing moves until you decide whether to keep or to replace it.

A new table in the browser needs its name in `YOURS` in `db.ts`, and nothing on the server.

## Partners

An invitation is a link that works once, for a week. Whoever has an account can also be asked by username (`ask`). They see who asks, and say yes or no. Until then, the one who asks sees only the username that they typed. If both ask, both have said yes. Then two people see of each other:

| | Seen by the partner |
| --- | --- |
| Name, username, picture, days in a row, which problems you solved and when | Always |
| Your last code that passed everything | After they solved or revealed the same problem |
| Notes, answers, failed runs, what you gave up on, reports, email address | Never |

The browser writes a summary of what partners may see (`src/lib/summary.ts`), because only the browser has the rules of progress. For the code, the server looks into the summary of the one who asks: is this problem open for them? Somebody could cheat here with their own summary, but would only spoil the problem for themselves.

A challenge is only a row: from whom, to whom, which problem. It disappears from the board when it is solved.

## The front desk

`/admin` is where the team sees what happens. For everybody else, the page and its addresses do not exist (404).

| | Numbers | Messages, note at the entrance | People, switches |
| --- | --- | --- | --- |
| Student: everybody, by default | | | |
| Team member | yes | yes | |
| Admin | yes | yes | yes |
| Owner | yes | yes | yes, and nobody can change them |

- **The owner stands in no table.** It is whoever signs in with the confirmed email address in the secret `OWNER` ([deploy.md](deploy.md)). So nobody can become the owner, or take it away, through the site or the database. On `localhost`, it is the test login "Owner".
- Admins give the other roles, in the column `staff`. Nobody can change themselves, so there is always somebody left.
- Members see how many people solved something, but not who. They see names only below messages, and never an email address.

**Visits** (`visits.ts`, `src/lib/visits.ts`). We want to know how many people come and what they open, but not who they are. So a page sends only words to count: "page /react", "device phone", "hour 21". The table `visit` has sums for each day, and nothing in it belongs together. To count people and not only pages, the browser itself remembers the day of its last visit, and says "new" or "I was here 3 days ago". Nobody gets a number or a cookie for this.

- Each word counts once a day for each browser. It is sent when somebody leaves the page or turns to another tab.
- What people without an account solve is not sent at all, because [the privacy page](../src/features/account/Privacy.tsx) promises that. The numbers about solving come from the saved progress of people with an account.
- `/?from=friend` in a link names its source. An invitation counts only as `/join`, and texts in quotes are taken out of errors, because they could be somebody's.
- The team does not count. Neither do robots that say what they are. A day has room for 1,000 different words of each kind, in case somebody makes some up.

**Messages** (`messages.ts`). Anybody can write from `/support`, also without an account. The browser keeps the id of the message, and whoever knows the id can read the answer. There is no email, because sending some costs money. A thank-you is shown on `/support` only if its writer allowed it and somebody of the team chose it.

**Treats** are thank-you messages with `things`, such as `Chai,Coffee`: what somebody gave, with the name for the label. The site never hears of a payment. So whoever gave something says so, the team looks for it in the payment app, and one click at the front desk puts it on the wall. Until then, only the giver sees it there. The server does not know which things there are (`PLATES` in `features/support/support.ts`), and a page leaves out the ones that it does not know.

**Switches** (`site.ts`). An admin can turn off the free AI, messages and new accounts, and set how many free interviews a day has. The server asks for them where it matters, so turning off works at once and for everybody.

## Rules for every address

- **Only pages of this site may change something.** The server compares the `Origin` that the browser sends. Other websites fail, and so does practice code, because its frame has no address (`onlyThisSite`).
- `throw new Stop(status, message)` ends a request. The message is shown to people, so write a sentence that helps. Any other error is written into the log, and people see only that something failed.
- What costs something is limited for each person and day, with `count` in `usage.ts`: 5,000 saved rows, 20 invitations, 50 challenges, 10 free answers. The free interview has a rule of its own (`goOn`): one for each person, with at most 40 requests, and 20 a day for everybody, unless the front desk says another number. Messages are 100 a day for everybody together.
- Everything about a person hangs on their row in `user` with `ON DELETE CASCADE`. So "Delete my account" is one line, and a test looks into every table afterwards.

## Changing the tables

Add a file with the next number: `server/migrations/0008_<what>.sql`. It may also drop the table `ai_key`, which is empty, and then `services` can go from the answer of `/api/me` (`app.ts`). Never edit an old one, because it has already run. The server runs new files by itself with the first request after a deployment. Until all servers are new, the old version works with the new tables, and it has to be able to.

A table with something about people needs `REFERENCES user (id) ON DELETE CASCADE`.

## Tests

`server/*.test.ts` run the real server against the real implementation of D1 on your computer: two people who must not see each other's data, forged cookies, requests from other sites, every way to sign in with a pretend Google, GitHub and Resend, limits, deleting an account, who may do what at the front desk.

To see it yourself, start `pnpm dev`, and sign in with two names in two windows, one of them private. With the name "Owner", you see the front desk.
