# B1 यात्रा

An iPhone-friendly web app that prepares one Nepali speaker for the Goethe-Zertifikat B1, with the single goal of passing each module (60 of 100 points).

## What is inside

| Part | Content |
| --- | --- |
| Daily hour | 10 min flashcards, 20 min grammar, 30 min exam practice |
| Vocabulary | 288 words in 12 everyday topics, with spaced repetition |
| Grammar | 14 lessons explained in Nepali, 8 questions each |
| Writing | 18 tasks, one template per task type, model answers, AI feedback |
| Speaking | 15 tasks with model dialogues read aloud, recording, self-rating |
| Reading | 18 exercises covering all 5 exam parts |
| Listening | 13 exercises covering all 4 exam parts |

## Put it online (free plans)

1. **GitHub:** the code is at https://github.com/Syodeyz/b1-yatra (public). Never commit the access codes.
2. **Cloudflare:** open *Workers & Pages*, choose to create a Worker by importing a Git repository, and pick this one. Keep the name `b1-yatra` and the deploy command `npx wrangler deploy`. The first deploy creates the database.
3. **Access codes:** in the new Worker, open *Settings*, then *Variables and Secrets*, and add two secrets. Make each at least 12 random letters and digits, and make them different.
   - `LEARNER_CODE`: she types this once in the app, under मेरो
   - `COACH_CODE`: you use this at `/coach` to see her progress (read only)

Without the codes the app still works, but progress stays on the phone and there is no AI feedback.

After that, every push to the main branch updates the app by itself.

## On her iPhone

1. Open the link in **Safari**, tap **Share**, then **Add to Home Screen**.
2. Open the app **from the new icon**. Safari and the icon keep separate storage, so enter the code there, not in Safari.
3. Under मेरो, enter the code and the exam date.
4. For a clearer voice, download a German voice in the iPhone's accessibility settings, under spoken content.

## Work on it

```
npm install
copy .dev.vars.example .dev.vars
npm run dev
npm test
```

- Content lives in `public/content/`. Progress is stored by id, so add new words **at the end** of a topic and never reuse an exercise id.
- AI feedback cannot run in local mode; it needs Cloudflare. The model is set at the top of `src/worker.js`, together with a limit of 30 requests a day.
- On Windows, a very long folder path stops the local database from opening. Use a short path such as `C:\b1-yatra`.

## Good to know

- Scores are practice scores, not a prediction. AI points are an estimate, and speaking is self-rated.
- Exam format: reading 65 minutes and listening about 40 minutes with 30 items each, 60 of 100 points to pass a module. Check the current rules on goethe.de before booking, including how to repeat a module. All exercises here are original, so also do the free official model test before the exam.
