# How the AI works

Four things use an AI: the mock interview, the review of your code, the feedback on your answers, and the tutor of a lesson. All of them are optional. The rest of the app never needs one.

## From a question to an answer

```
page → ask.ts → services.ts → /api/ai/relay/<service> → Gemini, OpenRouter, Groq, Claude, OpenAI, Grok
       who?     how?           adds the key
```

Everything in the browser is in `src/features/ai/`:

- `config.ts` lists the services with their models and prices, and how hard a model thinks for each task. The free ones come first. To change a model, change it here.
- `ask.ts` decides who answers. In an interview you choose. Everything else goes to the first service that you have connected, and short questions otherwise to the free AI of the site.
- `services.ts` turns a question into the request of each service, with their own libraries. They are large, so they load when somebody asks. It also decides what counts: an answer that was cut off or declined never does. Conversations are kept in the format of Claude, which holds the most. The others get the text and the pictures.
- `prompts.ts` has the instructions for reviews, feedback and the tutor. Those for interviews are in `features/interview/rounds.ts`.

What is special about some of them:

| Service | |
| --- | --- |
| Gemini | The best free model is slow at busy hours, so it has backups. If a model fails or stays silent for some seconds, the next one gets the same question, and whoever speaks first answers. In a conversation, that one is asked first for the next 15 minutes |
| OpenRouter | `openrouter/free` picks another free model for each question |
| Groq | It sees no pictures, and sends a report only as a whole |
| Claude | It is told to keep a conversation in its cache, which makes long interviews cheap |

## Who has the keys

**No page ever has a key.** The browser asks our own address, and the relay adds the key on the way. `server/relay.ts` knows six services and two kinds of requests: a question, and whether a key works. It passes on nothing about the browser, and no cookies. The answer comes back piece by piece, as the service writes it.

| | On the website | On your own computer |
| --- | --- | --- |
| The relay is | `server/ai.ts` | `build/ai.ts`, inside `pnpm dev` and `pnpm preview` |
| The keys are | encrypted in the database, each one for its person and service. There is no way to read one again | in `.env.local`, which Git ignores. The names are in `config.ts` |
| It works for | who is signed in | everybody at `localhost`, without signing in |

- **OpenRouter has a button instead of a key.** You sign in there and come back (`openrouter.ts`). The browser invents a secret and sends only its fingerprint, so nobody else can use the code that comes back. Our server exchanges this code for the key.
- **Claude** also works with `ant auth login` on your own computer, without a key.
- With the plan of ChatGPT or Claude, people cannot sign in here. Anthropic [forbids it](https://code.claude.com/docs/en/legal-and-compliance) to other apps, and OpenAI [allows it](https://developers.openai.com/siwc) only for selected partners and for apps on your own computer. For Gemini and Grok we found nothing like it (December 2026).

## The free answers of the site

Everybody who signs in gets 10 answers a day without an AI of their own: for reviews, feedback and the tutor (`free` in `TASKS`). An interview is too long for that.

They come from a small model at Cloudflare (`FREE_MODEL` in `server/ai.ts`) and cost nothing, but all visitors share one quota a day. When it is used up, the site says so, and an answer that failed does not count. This model runs only on the website, so `pnpm dev` does without it.

## The interview

`/interview` shows the rounds as notes (`Hub.tsx`), and `?round=React` opens the page where you prepare one of them (`Lobby.tsx`).

`rounds.ts` describes the five rounds. Each has a list of situations, and every call draws some of them by chance, so no two calls are the same. The instructions contain the round, the level, your last reports and, if you want, your résumé and the job description.

**From a design, you come with its problem.** `/interview?design=<slug>` takes `call` from its brief, the words of a product manager. With `&board=mine`, the board that you drew before is there from the start. The interviewer gets neither the plan nor the checklist nor the solution, so they judge only what you show.

`interview.ts` builds the conversation. The interviewer sees the shared screen as text:

| You send | It means |
| --- | --- |
| `<editor>`, `<file>`, `<board>`, `<preview>` | what changed in the editor, on the whiteboard or in your running app since the last turn |
| `<deleted>` | lines that you wrote and took back |
| `<clock>` | how much time has passed |
| `<quiet>` | nobody spoke, the interviewer only looks |
| `<pause>` | your answer went out by itself, after a pause |

The interviewer can add blocks to what they say: `<task>` writes the task down, `<editor>` adds lines below yours, and `<board>` draws. If the whole answer is `…`, they say nothing, or they nod.

- **The board travels as text**, one line for each thing (`board.ts`), because that is cheap and every model understands it. A picture goes along only if you drew something by hand.
- **The interviewer looks by themselves**, at most 15 times in a call, and only after a pause in your work. You can switch that off in the lobby.
- **Messages are only added, never changed.** Claude refuses a conversation that is different from the last one. So the instructions are saved with it, too.
- **Your voice** is turned into text by the browser (`voice.ts`). In Chrome, that happens on servers of Google.

## What is sent, and what is not

| Feature | What the service gets |
| --- | --- |
| Interview | What you say, the shared screen, and the résumé and job description if you added them. Email addresses, links and phone numbers are taken out first |
| Review | The text of the exercise and your code from one run |
| Feedback | One question with its code, a strong answer, and yours |
| Tutor | The lesson and your questions |

- **No prompt may contain a solution, a hidden check or a locked twist.** Otherwise the AI could tell you.
- **While you solve something, there is no AI.** The review waits for a run, and in the part "Practise" of a chapter, the tutor is off until you open the solution.
- What a service does with your words is in its own rules. Google may use what you send through a key without billing to improve its products. [Cloudflare](https://developers.cloudflare.com/workers-ai/platform/data-usage/) does not train models with it, and [Groq](https://console.groq.com/docs/your-data) normally does not keep it. `Connect.tsx` tells people before they connect something, and `/privacy` has the rest. If you change what is sent, change these, too.

## What it costs

A question is only sent when you click, when you answer in an interview, or when the interviewer looks at your screen. After an interview, the app shows what it cost, from the numbers that the service sent back. With a free service, that is nothing. `config.ts` has the prices, and the date on which they were true.

## Testing without paying

`features/ai/ai.test.ts` covers the rules with answers that it makes up, and `server/ai.test.ts` the relay, the keys and the free answers. For a whole interview in a browser that a script controls, answer the requests to `/api/ai/` yourself, for example with `page.route` of Playwright. **At `localhost`, the real keys in `.env.local` work**, so do that before the first page opens. Real requests cost money or free quota. Make them on purpose.
