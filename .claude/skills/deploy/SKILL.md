---
name: deploy
description: Puts Engineering Gym online on Cloudflare, sets up the login with Google, GitHub and codes by email, and finds out what is wrong with the live site. Use when somebody wants to deploy, publish or update the website, add a login or a secret, go back to an older version, or when something works in `pnpm dev` but not online.
---

# Put the site online

Read `docs/deploy.md` first. It has every step, the limits of the free plan, and what to do when something is wrong.

## Three rules

1. **The owner decides.** A merge into `main` changes a public website that other people use, and so does `pnpm ship`. Open a pull request that says in one sentence what will be new for visitors, wait until its checks pass, and leave the merge to the owner. Never push to `main`.
2. **Never see a secret.** Do not ask for one in chat, do not read one from a file, and do not put one into a command. The owner saves the secrets of the site in the dashboard of Cloudflare, or runs `cf auth login`, `cf workers secrets update …` and `gh secret set …` themselves, for example with `!` in front of the command in Claude Code. You may list the names of secrets, never the values.
3. **Only finished work goes out.** `pnpm test` and `pnpm build` pass on your computer before you push. The pipeline checks it again, on a slower one.

## Before

- Start `pnpm preview` and open the pages that you changed. It uses the real headers, so a picture, a frame or a font from a new address fails here, and not in `pnpm dev`. The console of the browser must be empty.
- Has a table changed? The new file in `server/migrations/` must let the old version of the server go on working, because both run for a moment, and because a rollback does not bring the old tables back.
- Does the site save, send or show something new about people? Then `/privacy` has to say so.
- No key may be in the output. The names are in `src/features/ai/config.ts`. Search `.cloudflare/output` for the values in `.env.local` without printing them.

## After

Open https://engineeringgym.com in a private window, and look at:

- the start page, one exercise with a run of its checks, and one chapter with its live example (the locked frame),
- "Sign in" and the profile, if the site has a login,
- *Workers & Pages → engineering-gym* in the dashboard: errors, and the CPU time. The free plan allows 10 ms for each request.

If something is broken, go back to the last version first and look for the reason afterwards.

## Works in `pnpm dev`, but not online

| What fails | Look at |
| --- | --- |
| A picture, font, frame or voice from another website | `Content-Security-Policy` in `public/_headers` |
| An exercise or an example does not run | The rules for `/frame` and `/assets/*` in the same file |
| A page has the wrong title, or answers with 404 | Its line in `src/lib/pages.ts` and `src/lib/heads.ts`, and `public/_redirects` |
| Signing in | The callback address, and whether all secrets are there |
| The free answers | Only the live site has them. The quota is shared by all visitors, and new at midnight (UTC) |
| Something that starts at once, before a request | At Cloudflare, no random values, timers or requests are allowed while the server starts |
