# How the server works

Practising needs no server: exercises are files, and progress is saved in the browser. The server adds what one browser cannot do alone: sign in, have the progress on every device, practise with a partner, and ask an AI with a key that no browser ever sees.

It is one small [Express](https://expressjs.com) app. It runs as a [Cloudflare Worker](https://developers.cloudflare.com/workers/) with the database [D1](https://developers.cloudflare.com/d1/), which is SQLite. `pnpm dev` runs the same server on your computer, with a database in `.cloudflare/`.

| File in `server/` | What it does |
| --- | --- |
| `index.ts` | The start. Everything goes to Express, except the answers of an AI |
| `app.ts` | Express: who may ask, who you are, errors |
| `auth.ts` | Signing in, and who is asking |
| `progress.ts` | Your progress, from and to your devices |
| `partners.ts` | Invitations, challenges, and the code of a partner |
| `ai.ts`, `relay.ts` | Keys, free answers, and the way to the AI services ([ai.md](ai.md)) |
| `lock.ts` | Encrypts keys, checks signatures |
| `usage.ts` | Counts what is limited for each day |
| `migrate.ts`, `migrations/` | Creates and changes the tables |
| `testing.ts` | The whole server with an empty database, for tests |

`src/lib/api.ts` has the types of what both sides say. The server imports only types from `src/`, and `src/` imports nothing from the server.

## Signing in

[Better Auth](https://better-auth.com) does the work with Google and GitHub. Only the addresses in `AUTH_PATHS` are open; the library has many more.

- **We keep name, email address and picture.** Everything else that the library would save is thrown away before: the tokens of Google and GitHub, the internet address, the browser.
- **A login lasts for 60 days after the last visit.** The cookie is signed, and scripts cannot read it. Once a day, a visit renews it (`renew`).
- **`personOf` checks the cookie itself**, although the library could. Its way needs 10 ms of computing time for the first request after a pause, and that is all that is free. So we check the signature and ask the database once. A test signs in through the library and makes sure that both agree.
- **On `localhost` there is a test login** with any name, so that you can try everything without Google or GitHub. It depends on the address and does not exist on the internet.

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

An invitation is a link that works once, for a week. Then two people see of each other:

| | Seen by the partner |
| --- | --- |
| Name, picture, days in a row, which problems you solved and when | Always |
| Your last code that passed everything | After they solved or revealed the same problem |
| Notes, answers, failed runs, what you gave up on, reports, email address | Never |

The browser writes a summary of what partners may see (`src/lib/summary.ts`), because only the browser has the rules of progress. For the code, the server looks into the summary of the one who asks: is this problem open for them? Somebody could cheat here with their own summary, but would only spoil the problem for themselves.

A challenge is only a row: from whom, to whom, which problem. It disappears from the board when it is solved.

## Rules for every address

- **Only pages of this site may change something.** The server compares the `Origin` that the browser sends. Other websites fail, and so does practice code, because its frame has no address (`onlyThisSite`).
- `throw new Stop(status, message)` ends a request. The message is shown to people, so write a sentence that helps. Any other error is written into the log, and people see only that something failed.
- What costs something is limited for each person and day, with `count` in `usage.ts`: 5,000 saved rows, 20 invitations, 50 challenges, 10 free answers. The free interview has a rule of its own (`goOn`): one for each person, with at most 40 requests, and 20 a day for everybody.
- Everything about a person hangs on their row in `user` with `ON DELETE CASCADE`. So "Delete my account" is one line, and a test looks into every table afterwards.

## Changing the tables

Add a file `server/migrations/0003_<what>.sql`. Never edit an old one, because it has already run. The server runs new files by itself with the first request after a deployment. Until all servers are new, the old version works with the new tables, and it has to be able to.

A table with something about people needs `REFERENCES user (id) ON DELETE CASCADE`.

## Tests

`server/*.test.ts` run the real server against the real implementation of D1 on your computer: two people who must not see each other's data, forged cookies, requests from other sites, a complete login with a pretend GitHub, limits, deleting an account.

To see it yourself, start `pnpm dev`, and sign in with two names in two windows, one of them private.
