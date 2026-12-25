# Putting the site online

The whole site is one Cloudflare Worker: files, a small server and a database. All of it fits into the free plan. `cloudflare.config.ts` describes it, and [backend.md](backend.md) explains the server.

## The first time

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up), and confirm the email that Cloudflare sends you.
2. Choose the address. On the page [*Workers & Pages*](https://dash.cloudflare.com/?to=/:account/workers-and-pages), select *Change* next to *Your subdomain*. The site will be at `https://engineering-gym.<subdomain>.workers.dev`. **Choose it well.** Browsers keep the progress of everybody without an account for exactly this address, so a new one looks like lost progress.
3. Sign in from your computer. A browser window asks you to confirm.

   ```sh
   pnpm exec cf auth login
   ```

4. Deploy. This runs all tests, builds the site, creates the database `gym` and uploads everything.

   ```sh
   pnpm ship
   ```

At the end, it prints the address. Now everybody can practise. "Sign in" appears after the next step.

## Login

Google and GitHub each want to know the site before people can sign in with them. One of the two is enough. `<site>` stands for your address.

**GitHub**

1. Open *Settings → Developer settings → OAuth apps → New OAuth App*.
2. Homepage URL: `<site>`. Authorization callback URL: `<site>/api/auth/callback/github`. Leave "Enable Device Flow" off.
3. After "Register application", you see the client ID. Create a client secret next to it, and copy it at once.

**Google**

1. Open the [clients page of the Google Auth Platform](https://console.cloud.google.com/auth/clients). It first asks for a project and for some facts about the app. Choose the audience *External*.
2. Create a client of the type *Web application*. Authorized redirect URI: `<site>/api/auth/callback/google`.
3. Copy the client ID and the secret. Google shows the secret only once.
4. Under *Branding*, enter `<site>` as the homepage and `<site>/privacy` as the privacy policy. Under *Audience*, publish the app. The site only asks for name, email address and picture, so [Google does not have to review it](https://support.google.com/cloud/answer/13463073). Its window shows your address instead of the name of the app until you let Google check the brand, which is not necessary.

**The secrets**

`AUTH_SECRET` is any long random text. This command makes one:

```sh
openssl rand -base64 32
```

Then give all of them to Cloudflare. The tool asks for one after the other and hides what you paste. They go nowhere else: not into Git, not into a file.

```sh
for name in AUTH_SECRET GITHUB_CLIENT_ID GITHUB_CLIENT_SECRET GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET; do
  pnpm exec cf workers secrets update $name --type secret_text
done
```

**You are the owner**

The site has a front desk at `<site>/admin`, with the numbers, the messages of visitors, all accounts and some switches ([backend.md](backend.md#the-front-desk)). It opens only for you, and for people to whom you give a role there. One more secret says who you are: the email address of the Google or GitHub account that you sign in with.

```sh
pnpm exec cf workers secrets update OWNER --type secret_text
```

It is a secret, because this code is public and your address is nobody's business. At GitHub, take the primary email address, and it has to be confirmed.

A login appears on the site as soon as its two values and `AUTH_SECRET` are there. Do not change `AUTH_SECRET` later without a reason: it signs all logins and locks the AI keys of everybody, so all people would have to sign in and connect their AI again.

## Every other time

```sh
pnpm preview   # the finished site on your own computer, with the real headers
pnpm ship      # tests, build, upload
```

`pnpm preview` has a database of its own in `.cloudflare/`, a test login, and no free AI answers.

People who have the site open keep the old version. When they need a part of it that is gone, the page loads itself again and has the new one.

## What visitors get

**Files and server.** Only addresses below `/api/` start the server. Everything else is a file, and Cloudflare does not count files.

**`public/_headers`** says what a browser may do with the site:

- Pages run scripts of this site only. The one script inside `index.html` is allowed by its fingerprint. If you change it, `build/headers.test.ts` tells you the new one.
- The page of the locked frame has no rights, even if somebody opens it alone.
- Pictures, fonts and frames may come only from the places that are listed. **A new outside address, for example for a voice or a picture, has to be added here.** `pnpm dev` does not use this file, so try such a change with `pnpm preview`.
- Browsers show their copy of a file at once and ask for a newer one in the background. They never keep it for good, because a missing file is answered with the start page, and that would stay.

**The database** brings itself up to date. The first request after a deployment runs every new file in `server/migrations/`, each one completely or not at all.

**The log** has only errors, no visits, and Cloudflare deletes it after 7 days at the latest.

## What is free, and how much we need

| | Free each day | Then |
| --- | --- | --- |
| Requests to the server | 100,000. Opening the site is one, leaving it is one (it counts the visit), saving progress is one | Login and saving pause until midnight (UTC). Practising goes on |
| Database | 5 million rows read, 100,000 written, 500 MB in total | Saving pauses. Progress waits in the browser |
| Free AI answers | 10,000 units of Workers AI for all visitors together. By estimate, an interview needs 440 of them, and a short answer 40 to 125. So 20 interviews leave room for some dozen answers | The site says so and offers to connect an AI, or to watch the example |
| Computing time | 10 ms for each request | Error 1102, if it happens often |

The last one matters most. Measured with the finished server in Cloudflare's own runtime, on an Apple M5 in December 2026:

| Request | The first one after a pause | The next ones |
| --- | --- | --- |
| Who am I? (each time the site opens) | 6 ms, signed in 8 ms | 0.3 ms, signed in 0.8 ms |
| Saving one change | 10 ms | 1 ms |
| An answer of an AI, through the relay | 3 ms | 0.5 ms |

Servers are slower than that computer. So after the first deployment, look at the CPU time under *Workers & Pages → engineering-gym → Metrics*. Cloudflare tolerates single requests above the limit. If many are, let the most frequent ones go past Express, as `server/index.ts` does for the AI.

## When something is wrong

| You see | Try |
| --- | --- |
| No front desk | `OWNER` must be exactly the email address on your profile. Reload the page after you have changed it |
| No "Sign in" | A secret is missing. `pnpm exec cf workers secrets list` shows the names of all that are there |
| "The sign-in did not work" | The callback address at Google or GitHub must be the one above, letter by letter. Google may need some hours for a change |
| "Something failed on the server" | The error is in the dashboard: *Workers & Pages → engineering-gym → Observability* |
| The new version is broken | *Workers & Pages → engineering-gym → Deployments*, the three dots of an older version, *Rollback*. The database stays as it is, so a new table must never break the old version |
| Data was destroyed | D1 can go back to any minute of the last 7 days: `pnpm exec cf d1 time-travel --help` |
