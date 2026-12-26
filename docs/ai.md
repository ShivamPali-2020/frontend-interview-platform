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
- `prompts.ts` has the instructions for reviews, feedback and the tutor. Those for interviews are in `features/interview/prompt.ts`.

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

Everybody who signs in gets 10 answers a day without an AI of their own: for reviews, feedback and the tutor (`free` in `TASKS`).

**And one interview.** It lasts 8 minutes, so there is no time to build an app. Nobody looks at the screen on their own, and the résumé stays out of it. There are 20 of them a day for all visitors together (`goOn` in `server/usage.ts`). Whoever has begun can always finish, and somebody who stopped after a few words may start again (`BARELY`). Afterwards, or when all of today are taken, the lobby shows how to connect an AI, and offers the example. In the middle of a call, one can go on with an AI of one's own.

All of this comes from a small model at Cloudflare (`FREE_MODEL` in `server/ai.ts`) and costs nothing, but all visitors share one quota a day. When it is used up, the site says so, and a short answer that failed does not count. This model runs only on the website, so `pnpm dev` does without it.

## The interview

It looks like a video call. `/interview` shows the rounds as notes (`Hub.tsx`), and `?round=React` opens the room in front of the call (`Lobby.tsx`), where you choose who calls you, and try your voice and your camera. `Room.tsx` is the call, and `ReportPage.tsx` what comes after it. The rest of `src/features/interview/`:

| File | |
| --- | --- |
| `people.ts`, `Face.tsx` | Who calls: name, accent, voices that fit, and the drawn face |
| `rounds.ts` | The five rounds, the levels and the lengths |
| `situations.ts` | What a call can be about ([content.md](content.md#situations-for-the-interview)) |
| `prompt.ts` | The first words, and the instructions |
| `interview.ts` | The conversation: what the interviewer gets, and what their words do |
| `board.ts` | The whiteboard as text |
| `report.ts` | What a report contains |
| `Stage.tsx`, `Desk.tsx` | The people, and the screen that you share |
| `Ring.tsx` | Somebody calls, on the start page and after an exercise |
| `example.ts`, `ExampleCall.tsx` | An invented call that everybody can watch, at `/interview/example` |

**How a call goes.** The app itself says hello and asks "tell me a bit about yourself", so the first request comes after your first words. The interviewer asks one thing about it, and then "okay, let's build …": they walk you through the task, and it lands on the sheet next to your work. You ask, build and defend. Later, one thing changes. The words are casual, and those of the interviewers from India have some Hindi in them. The questions are difficult.

**The sheet** is there in every round. The report goes through it line by line: met, partly or missed, and the moment that shows it. Your introduction gets its own part, which does not count for the result.

**Nothing comes back too soon.** `deal` draws the situations, a product and a change, and always those that came up least often. They count as soon as a call begins, also if you stop it early (`drew/…` in the table `settings`). On top of that, the interviewer gets every question from all your earlier reports of this round.

The interviewer sees the shared screen as text:

| You send | It means |
| --- | --- |
| `<editor>`, `<file>`, `<board>`, `<preview>` | what changed in the editor, on the whiteboard or in your running app since the last turn |
| `<deleted>` | lines that you wrote and took back |
| `<clock>` | how much time has passed |
| `<quiet>` | nobody spoke, the interviewer only looks |
| `<pause>` | your answer went out by itself, after a pause |

The interviewer can add blocks to what they say:

| They send | It does |
| --- | --- |
| `<task>`, `<asked>`, `<change>` | writes the task on the sheet, then what you found out about it, and what has changed |
| `<editor>` | adds lines below yours |
| `<board>` | draws |
| `…`, and nothing else | they say nothing, or they nod |

- **Nothing ever lies on your work.** Faces, words and the sheet stay in a column of their own (`call` in `styles.css`). The interviewer draws only while your pen is up, the board moves only after you have rested for some seconds, their lines leave your cursor and your undo alone, and no tab changes while you draw or type. If you change something here, try it with a pen in your hand, on a phone, too.
- **The board travels as text**, one line for each thing (`board.ts`), because that is cheap and every model understands it. A picture goes along only if you drew something by hand.
- **The interviewer looks by themselves**, at most 15 times in a call, and only after a pause in your work. You can switch that off in the lobby.
- **Messages are only added, never changed.** Claude refuses a conversation that is different from the last one. So the instructions are saved with it, too.
- **The browser writes down what you say, and reads the answers aloud** (`voice.ts`). `people.ts` knows the names of the voices that Windows, macOS, Android, Chrome and Edge bring along, and picks one with the right accent. Chrome on a Mac has one voice from India, Edge has natural ones. Safari only listens while Siri or Dictation is on, and the call says so.
- **The camera is only a mirror.** It starts when you press the button, its picture stays in the page, and nobody records it.

**A call about something you have made.** From a design, you come with its problem: `/interview?design=<slug>` takes `call` from its brief, the words of a product manager. With `&board=mine`, the board that you drew before is there from the start. `/interview?defend=<slug>` is about your last solution of an exercise. It takes 10 minutes, and starts with your code instead of you. The interviewer gets the text of the exercise and what you wrote, but neither a plan nor a checklist nor our solution, so they judge only what you show. If most of the code was there before, as in a broken page or an incident, they know it (`REPAIRED` in `prompt.ts`), and ask about the repair.

**Somebody calls you.** Once a day, one of the interviewers rings at the top of the start page, without a sound. "Later" keeps it quiet until tomorrow, and so does a call. After you have solved a problem, an app, a broken page or an incident, they ask you to defend it. The first shows only if there is an AI for it, the second also if you could sign in and get one.

## What is sent, and what is not

| Feature | What the service gets |
| --- | --- |
| Interview | What you say, the shared screen, and the résumé and job description if you added them. Email addresses, links and phone numbers are taken out of these two first. If you defend an exercise, also its text. Never your camera |
| Review | The text of the exercise and your code from one run |
| Feedback | One question with its code, a strong answer, and yours |
| Tutor | The lesson and your questions |

- **No prompt may contain a solution, a hidden check or a locked twist.** Otherwise the AI could tell you.
- **While you solve something, there is no AI.** The review waits for a run, and in the part "Practise" of a chapter, the tutor is off until you open the solution.
- What a service does with your words is in its own rules. Google may use what you send through a key without billing to improve its products. [Cloudflare](https://developers.cloudflare.com/workers-ai/platform/data-usage/) does not train models with it, and [Groq](https://console.groq.com/docs/your-data) normally does not keep it. `Connect.tsx` tells people before they connect something, and `/privacy` has the rest. If you change what is sent, change these, too.

## What it costs

A question is only sent when you click, when you answer in an interview, or when the interviewer looks at your screen. After an interview, the app shows what it cost, from the numbers that the service sent back. With a free service, that is nothing. `config.ts` has the prices, and the date on which they were true.

## Testing without paying

`features/ai/ai.test.ts` covers the services with answers that it makes up, `features/interview/interview.test.ts` everything about the call and its report, and `server/ai.test.ts` the relay, the keys and what is free. For a whole interview in a browser that a script controls, answer the requests to `/api/ai/` yourself, for example with `page.route` of Playwright. **At `localhost`, the real keys in `.env.local` work**, so do that before the first page opens. Real requests cost money or free quota. Make them on purpose.
