# How the AI works

Four things use an AI: the mock interview, the review of your code, the feedback on your answers, and the tutor of a chapter. All of them are optional. The rest of the app never needs one.

## From a question to an answer

```
page → features/ai/ask.ts → /api/ai → features/ai/server.ts → services.ts → Gemini, Claude or OpenAI
```

- `config.ts` lists the services with their models and prices, and how hard a model thinks for each task. The free one comes first. To change a model, change it here.
- `server.ts` runs inside `pnpm dev` and is the only file that reads the keys. It accepts questions only from the app itself: no other website and no practice code can send one. It also decides what counts: an answer that was cut off or declined never does.
- `services.ts` turns a question into the request of each service. Conversations are kept in the format of Claude, which holds the most. The others get the text and the pictures.
- `prompts.ts` has the instructions for reviews, feedback and the tutor. Those for interviews are in `features/interview/rounds.ts`.

In an interview you choose who asks. Everything else goes to the first service with a key.

**The best free model of Gemini is slow at busy hours.** So it has backups. If a model fails or stays silent for some seconds, the next one gets the same question, and whoever speaks first answers. In a conversation, that one is asked first for the next 15 minutes.

## The interview

`rounds.ts` describes the five rounds. Each has a list of situations, and every call draws some of them by chance, so no two calls are the same. The instructions contain the round, the level, your last reports and, if you want, your résumé and the job description.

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
| Interview | What you say, the shared screen, and the résumé and job description if you added them. E-mail addresses, links and phone numbers are taken out first |
| Review | The text of the exercise and your code from one run |
| Feedback | One question, a strong answer, and yours |
| Tutor | The lesson and your questions |

- **No prompt may contain a solution, a hidden check or a locked twist.** Otherwise the AI could tell you.
- **While you solve something, there is no AI.** The review waits for a run, and in the part "Practise" of a chapter, the tutor is off until you open the solution.
- Google may use what you send through a key without billing to improve its products.

## What it costs

A question is only sent when you click, when you answer in an interview, or when the interviewer looks at your screen. After an interview, the app shows what it cost, from the numbers that the service sent back. With a free key of Gemini, that is nothing. `config.ts` has the prices, and the date on which they were true.

## Testing without paying

`features/ai/ai.test.ts` covers the rules with answers that it makes up. For a whole interview in the browser, start a small server that speaks like OpenAI and give it to `openai()` in `services.ts`. Real requests cost money or free quota, so make them on purpose.
