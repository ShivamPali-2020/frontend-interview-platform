# How the AI works

Four things use an AI: the mock interview, the review of your code, the feedback on your answers, and the tutor of a lesson. All of them are optional. The rest of the app never needs one.

## From a question to an answer

```
page → ask.ts → services.ts ─┬→ OpenRouter, Gemini, Groq, Claude, OpenAI, Grok   with your key, straight from the browser
       who?     how?         └→ /api/ai/relay/free → Cloudflare                  the free AI of this site
```

Everything in the browser is in `src/features/ai/`:

- `config.ts` lists the services with their addresses, models and prices, and how hard a model thinks for each task. The order counts: the free ones come first, and OpenRouter is the very first, because it needs a login and no key to copy. To change a model, change it here.
- `ask.ts` decides who answers: your AI that is in use, for everything. If you have none, the free AI of the site answers short questions, and one interview.
- `services.ts` turns a question into the request of each service, with their own libraries. They are large, so they load when somebody asks. It also decides what counts: an answer that was cut off or declined never does. Conversations are kept in the format of Claude, which holds the most. The others get the text and the pictures.
- `prompts.ts` has the instructions for reviews, feedback and the tutor. Those for interviews are in `features/interview/prompt.ts`.

What is special about some of them:

| Service | |
| --- | --- |
| Gemini | The best free model is slow at busy hours, so it has backups. If a model fails or stays silent for some seconds, the next one gets the same question, and whoever speaks first answers. In a conversation, that one is asked first for the next 15 minutes |
| OpenRouter | `openrouter/free` picks another free model for each question |
| Groq | It sees no pictures, and sends a report only as a whole |
| Claude | It is told to keep a conversation in its cache, which makes long interviews cheap |

## Switching

You can connect as many of them as you like, and one is **in use**: the one that you connected or switched to last. It answers everything, in interviews, reviews, feedback and the tutor, until you switch again. `src/lib/keys.ts` remembers it next to the keys (`ai` in `localStorage`), and `account().services` has it first.

- **There is one list for it** (`Services` in `Connect.tsx`), and it is wherever an AI is at work: on the profile, below an answer and next to the tutor (`Who`), after a problem (`Problem`), and in the tab "Your AI" of a call. The lobby has a row of its own, because there the site also tries whether each key works.
- **Switching asks nothing.** Only if an answer of the last one is still missing, the new one gets the same question at once.
- **In a conversation, the new one gets all of it**, in an interview also the résumé. It has to, because no service knows what another one was told. The call says so, and so does `/privacy`.
- **"Disconnect" removes a key**, everywhere in this list and in the lobby. Then the next one that you have connected answers.
- **A problem in a call opens the tab "Your AI" by itself.** The other tabs can still be read, and once somebody answers again, the one from before is back. The list never disappears under somebody who is typing a key.

OpenRouter and Gemini have the badge "Recommended" (`RECOMMENDED`). Both are free. OpenRouter needs no key to copy, and Gemini does not pick another model for each question.

## Who has the keys

**Only the browser of their owner.** People should not have to trust us with a key, so we never get one. It is saved in `localStorage` (`src/lib/keys.ts`), and every question goes from there straight to its service. Nobody needs an account for that. The page of an interview, the profile and `/privacy` promise it, and everybody can check it in the Network tab. So no key may ever go to our server, into a log or into the export.

A key in a browser is safe as long as no foreign code runs on the site:

- **No script comes from outside**, and a page may talk only to us and to the six services (`script-src` and `connect-src` in `public/_headers`). A test compares this list with `config.ts`.
- **Practice code cannot read a key.** Its frame counts as another website ([architecture.md](architecture.md)).
- **"Disconnect" removes a key.** Signing out with "No, remove it from here" removes all of them, and so does taking over another account.

What is special about some of them:

- **OpenRouter has a button instead of a key.** You sign in there and come back (`openrouter.ts`). The browser invents a secret and sends only its fingerprint, so nobody else can use the code that comes back. Then it exchanges this code for the key itself.
- **Google refuses a page that sends the headers in which the library of OpenAI describes itself.** So `services.ts` takes them out.
- **Claude** answers a page only with a header that its library adds (`dangerouslyAllowBrowser`). A few companies forbid their keys in browsers, and then Claude says so.
- **Grok** allows the key only with a `*`. Firefox still accepts that, but warns that it will not do so for ever. If Grok fails only there one day, this is why.

All six were tried with made-up keys in Chrome, Firefox and the engine of Safari (December 2026).

**On your own computer**, keys in `.env.local` work, too. Git ignores this file, and `config.ts` has the names. The dev server adds such a key on the way (`build/ai.ts`), so the browser never sees it. It asks only a fixed list of addresses, and only for pages at `localhost`. For Claude, `ant auth login` works without a key.

- With the plan of ChatGPT or Claude, people cannot sign in here. Anthropic [forbids it](https://code.claude.com/docs/en/legal-and-compliance) to other apps, and OpenAI [allows it](https://developers.openai.com/siwc) only for selected partners and for apps on your own computer. For Gemini and Grok we found nothing like it (December 2026).

## The free answers of the site

Everybody who signs in gets 10 answers a day without an AI of their own: for reviews, feedback and the tutor (`free` in `TASKS`).

**And one interview.** It lasts 8 minutes, so there is no time to build an app. Nobody looks at the screen on their own, and the résumé stays out of it. There are 20 of them a day for all visitors together (`goOn` in `server/usage.ts`). Whoever has begun can always finish, and somebody who stopped after a few words may start again (`BARELY`). Afterwards, or when all of today are taken, the lobby shows how to connect an AI, and offers the example. In the middle of a call, one can go on with an AI of one's own, in the tab "Your AI". In the lobby, one can go from the free call to an AI of one's own, and back.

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

- **Nothing ever lies on your work.** Faces, words and the sheet stay in a column of their own (`call` in `styles.css`). The interviewer draws only while your pen is up, the board moves only after you have rested for some seconds, their lines leave your cursor and your undo alone, and no tab of your work changes while you draw or type. If you change something here, try it with a pen in your hand, on a phone, too.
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

`features/ai/ai.test.ts` covers the services with answers that it makes up, `features/interview/interview.test.ts` everything about the call and its report, and `server/ai.test.ts` what is free. For a whole interview in a browser that a script controls, put a made-up key into `ai-keys` of `localStorage`, and answer the requests to the service yourself, for example with `page.route` of Playwright. **At `localhost`, the real keys in `.env.local` work** through `/api/ai/`, so answer these requests, too, before the first page opens. Real requests cost money or free quota. Make them on purpose.
