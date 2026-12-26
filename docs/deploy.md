# Putting the site online

The whole site is one Cloudflare Worker: files, a small server and a database. All of it fits into the free plan. `cloudflare.config.ts` describes it, and [backend.md](backend.md) explains the server.

## The address

The site is at **https://engineeringgym.com**, and nowhere else. The domain stands in `src/lib/address.ts`. The settings of Cloudflare, the address that a page tells to a search engine, and the list of all pages take it from there.

**It must never change.** Browsers keep the progress of everybody without an account for exactly this address, so another one looks like lost progress. That is also why there is no second one: a Worker with a domain of its own has no address at `workers.dev`, and `www` and `http` only lead to the right one.

For your own copy of this site, put your domain there, and into `.github/workflows/pipeline.yml`. It has to be in the Cloudflare account that hosts the site.

## The first time

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com) with the account that has the domain. Open the domain. It must say *Active*.
2. **Only https.** In the domain, open *SSL/TLS → Edge Certificates*, and turn on [*Always Use HTTPS*](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/). Without it, `http://engineeringgym.com` would be a second address, with other progress and without a login.
3. **Let `www` lead to the site.** Add a DNS record: type `AAAA`, name `www`, content `100::`, with the orange cloud. There is nothing at this address, and that is right: Cloudflare answers before anybody gets there. Then create a [redirect rule](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/) from `https://www.*` to `https://${1}`, with status 301, which keeps the query string.
4. **Make a key for the pipeline.** Open the [account API tokens](https://dash.cloudflare.com/?to=/:account/settings/api-tokens), and *Create token*. Under *Permission policies*, choose the template *Edit Cloudflare Workers*. In its policy for the account, add *D1* with *Edit*. In its policy for domains, choose only this one instead of all. Cloudflare shows the token once.
5. **Give it to GitHub.** It belongs to the environment `production`, and only runs of `main` get it from there. Both commands ask for a value and hide it. The [account ID](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/) is on the page *Workers & Pages*.

   ```sh
   gh secret set CLOUDFLARE_API_TOKEN --env production
   gh secret set CLOUDFLARE_ACCOUNT_ID --env production
   ```

   Without the tool `gh`, use *Settings → Environments → production* at GitHub. In a copy of this repository, create that environment first, and allow only the branch `main`.
6. Merge a pull request into `main`, or press *Actions → Pipeline → Run workflow* at GitHub. The first run also creates the database `gym` and gives the domain to the site. Cloudflare makes the DNS record and the certificate for it [by itself](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/). It cannot do that if there is a `CNAME` record for the bare domain already, so delete such a record first.

Now everybody can practise. If the browser complains about the certificate, wait some minutes. "Sign in" appears after the next step.

## Login

People can sign in with GitHub, with Google, or with an account of our own: a username and a password, or a code by email. One of the three is enough, and each appears on the site as soon as its secrets are there. Whoever uses the same address everywhere has one account ([how](backend.md#signing-in)).

**GitHub**

1. Open *Settings → Developer settings → OAuth apps → New OAuth App*.
2. Homepage URL: `https://engineeringgym.com`. Leave "Enable Device Flow" off. Authorization callback URL:

   ```
   https://engineeringgym.com/api/auth/callback/github
   ```

3. After "Register application", you see the client ID. Create a client secret next to it, and copy it at once.

**Google**

1. Open the [clients page of the Google Auth Platform](https://console.cloud.google.com/auth/clients). It first asks for a project and for some facts about the app. Choose the audience *External*.
2. Create a client of the type *Web application*. Authorized redirect URI:

   ```
   https://engineeringgym.com/api/auth/callback/google
   ```

3. Copy the client ID and the secret. Google shows the secret only once.
4. Under *Branding*, enter `https://engineeringgym.com` as the homepage, `https://engineeringgym.com/privacy` as the privacy policy, and `engineeringgym.com` as an authorized domain. Under *Audience*, publish the app. The site only asks for name, email address and picture, so [Google does not have to review it](https://support.google.com/cloud/answer/13463073). Its window shows your address instead of the name of the app until you let Google check the brand, which is not necessary.

**An account of our own**

It needs a service that sends codes by email. Without one, the site offers no passwords either, because nobody could confirm an address or replace a forgotten password.

[Resend](https://resend.com/pricing) sends them: up to 100 a day and 3,000 a month for free, and never a bill. When they are used up, the site says so, and people sign in with Google or GitHub. A day ends at midnight UTC.

1. Create an account at Resend, and add the domain `engineeringgym.com`. *Sign in to Cloudflare* [adds the DNS records by itself](https://resend.com/docs/dashboard/domains/cloudflare). They belong to `send.engineeringgym.com` and `resend._domainkey.engineeringgym.com`, so the site stays as it is. Leave tracking and receiving off.
2. Wait until the domain is *Verified*. That takes some minutes.
3. Create an [API key](https://resend.com/docs/dashboard/api-keys/introduction) that may only send, and only from this domain. Resend shows it only once.

The emails come from `login@engineeringgym.com`. This mailbox does not exist, and the email says that nobody reads answers.

**The secrets**

| Name | Value |
| --- | --- |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | From GitHub |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From Google |
| `RESEND_API_KEY` | From Resend |
| `AUTH_SECRET` | Any long random text. `openssl rand -base64 32` makes one |
| `OWNER` | Your email address, see below |

Open *Workers & Pages → engineering-gym → Settings* at Cloudflare. Under *Variables and Secrets*, press *Add*, choose the type **Secret**, and enter a name and its value. *Add variable* makes room for the next one, and *Deploy* saves all of them. Never choose *Text*: the dashboard shows it, and the next deployment deletes it. The secrets go nowhere else: not into Git, not into a file, and not to GitHub. Later deployments keep them.

The terminal can do it, too. The tool asks for one after the other and hides what you paste:

```sh
pnpm exec cf auth login   # once, a browser window asks you to confirm
for name in AUTH_SECRET OWNER GITHUB_CLIENT_ID GITHUB_CLIENT_SECRET GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET RESEND_API_KEY; do
  pnpm exec cf workers secrets update $name --type secret_text
done
```

**You are the owner**

The site has a front desk at `/admin`, with the numbers, the messages of visitors, all accounts and some switches ([backend.md](backend.md#the-front-desk)). It opens only for you, and for people to whom you give a role there. The secret `OWNER` says who you are: the email address of your account here. Your profile shows it under "Ways to sign in". It is a secret, because this code is public and your address is nobody's business.

If you came with GitHub first, it is the address that is marked as *Primary* in your [email settings](https://github.com/settings/emails), and it has to be confirmed there.

Every login also needs `AUTH_SECRET`. Do not change `AUTH_SECRET` later without a reason: it signs all logins and passwords, so all people would have to sign in again and choose a new password.

## Every other time

**What gets into `main` goes online.** So nobody pushes there. Every change gets a branch and a pull request:

```sh
git fetch && git switch -c my-change --no-track origin/main
pnpm dev                       # change something and try it
pnpm preview                   # the finished site on your own computer, with the real headers
git push -u origin my-change
gh pr create                   # or the button at GitHub
```

GitHub then does what `.github/workflows/pipeline.yml` says:

| When | What |
| --- | --- |
| A pull request is opened or changed | All tests, the types, the build, and a question to the Cloudflare tool whether it could upload it. Nothing goes online |
| It is merged into `main` | The same once more, because `main` may have changed meanwhile. If all of it passes, exactly these files go online, and the pipeline asks the live site for an answer |

If a step fails, everything stops, and the site stays as it is. *Actions* at GitHub shows each run, and *Deployments* what is online. The version at Cloudflare has the first seven letters of the commit as its tag.

**What stands in this repository is right.** If somebody changes other settings of the Worker in the dashboard, the next deployment puts them back. Only the secrets stay.

`pnpm preview` has a database of its own in `.cloudflare/`, a test login, and no free AI answers.

If GitHub does not work, `pnpm ship` does the same from your computer, after `pnpm exec cf auth login`. Do it only with the newest `main`, or the next merge takes your change away again.

People who have the site open keep the old version. When they need a part of it that is gone, the page loads itself again and has the new one.

## What visitors get

**Files and server.** Only addresses below `/api/` start the server. Everything else is a file, and Cloudflare does not count files.

**Every page has a file of its own** with the same app inside, but with its own title, description and address. The build writes them (`build/heads.ts`). An address that has something personal in it, such as an invitation, gets the file of its page through `public/_redirects`. For all others, the answer is `404.html` with the status 404. `pnpm dev` has only the first page, so try such things with `pnpm preview`.

**`public/_headers`** says what a browser may do with the site:

- Pages run scripts of this site only, and talk only to this site and to the AI services. That matters, because people keep the key of their AI in their browser. If a service is added, `build/headers.test.ts` asks for its address. The one script inside `index.html` is allowed by its fingerprint. If you change it, `build/headers.test.ts` tells you the new one.
- The page of the locked frame has no rights, even if somebody opens it alone.
- Pictures, fonts and frames may come only from the places that are listed. **A new outside address, for example for a voice or a picture, has to be added here.** `pnpm dev` does not use this file, so try such a change with `pnpm preview`.
- Cloudflare may not change a page (`no-transform`). For a free domain it otherwise adds a script to every page [without being asked](https://developers.cloudflare.com/speed/observatory/rum-beacon/#rum-excluding-eeagbch), which counts visitors for its *Web Analytics*. From the locked frame it would report which exercise is open, and `/privacy` promises that nobody does that.
- Browsers show their copy of a file at once and ask for a newer one in the background. They never keep it for good, because during an update a file can be missing, and the answer to that would stay, too.

**The database** brings itself up to date. The first request after a deployment runs every new file in `server/migrations/`, each one completely or not at all.

**The log** has only errors, no visits, and Cloudflare deletes it after 7 days at the latest.

## Search engines, and links in a chat

Both read the file of a page, and most of them never run our scripts. `src/lib/pages.ts` has the titles, because the browser shows them, too, and `src/lib/heads.ts` the descriptions. An exercise needs nothing there: its title, its setting and its first concept are enough. **All of that is public. Never write something into it that belongs to a solution, a hidden check or a locked twist.**

- `sitemap.xml` lists every page that is ready. `robots.txt` leads there, and keeps robots away from `/api/`, because their questions would use up our free requests.
- **The front desk, profiles, invitations and calls with their reports say `noindex`.** They must not stand in `robots.txt`: whoever may not open a page cannot read that it [wants to stay hidden](https://developers.google.com/search/docs/crawling-indexing/block-indexing).
- `public/preview.png` is the picture next to a shared link. `build/Billboard.tsx` draws it from parts of the site, and `pnpm exec node build/preview.ts` takes the photo again.

After the first deployment, tell Google that the site exists. Open the [Search Console](https://search.google.com/search-console), add the domain, confirm with a `TXT` record at Cloudflare that it is yours, and submit `https://engineeringgym.com/sitemap.xml`. It can take days until the first pages appear.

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
| A new page has the title "Nobody has drawn here yet", or no preview | It needs a line in `PAGES` (`src/lib/pages.ts`) and one in `ABOUT` (`src/lib/heads.ts`) |
| A chat shows an old picture or title | It keeps what it saw first. LinkedIn looks again if you open the link in its [Post Inspector](https://www.linkedin.com/post-inspector/) |
| No front desk | `OWNER` must be exactly the email address of the account that you signed in with ([which one?](#login)). Reload the page after you have changed it |
| No "Sign in" | A secret is missing, or its name has a mistake. The dashboard shows the names of all that are there, and so does `pnpm exec cf workers secrets list` |
| "The email could not be sent" | The log under *Observability* says why Resend refused it. Usually the domain is not verified, or the key is wrong |
| "The sign-in did not work" | The callback address at Google or GitHub must be the one above, letter by letter. Google may need some hours for a change |
| "Something failed on the server" | The error is in the dashboard: *Workers & Pages → engineering-gym → Observability* |
| The pipeline is red at "Tests and build" | Nothing went online. The step says what failed. `pnpm test` and `pnpm build` show the same on your computer |
| It is red at "Deploy" | The token is missing or old, or it may not change Workers and D1. Make a new one, save it again, and press *Re-run failed jobs* in the newest run. An older run would put its older version online |
| It is red at "Does the site answer?" | The new version is there, but it fails. Do a *Rollback* (next line), then look for the reason under *Observability*. After the very first deployment, the certificate may only need more time |
| The new version is broken | *Workers & Pages → engineering-gym → Deployments*, the three dots of an older version, *Rollback*. The database stays as it is, so a new table must never break the old version |
| Data was destroyed | D1 can go back to any minute of the last 7 days: `pnpm exec cf d1 time-travel --help` |
