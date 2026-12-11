# Guess the Snowman – Logicplum Christmas

A small website for the office game: players enter their name, match each of the 28 numbered
snowmen to a colleague (with name autofill), and submit **once**. Only you see the results.

- `public/index.html` – the game page you share with colleagues
- `public/admin.html` – your private results page (password protected), at `/admin`
- `api/submit.js` – saves each player's answers (one submission per name, timestamped on the server)
- `api/results.js` – scores everyone and ranks them: **most correct wins; a tie goes to whoever submitted first**
- `api/_lib.js` – the answer key and database helper (server only, never sent to the browser)

## Deploy on Vercel (about 10 minutes)

1. Push this folder to a GitHub repo (or run `npx vercel` inside it).
2. In Vercel, **Add New → Project**, import the repo. Framework preset: **Other**. No build command needed.
3. Add a database: in the project, **Storage → Create Database → Upstash for Redis** (free tier is plenty)
   and connect it to the project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
   (If you create the Redis on upstash.com yourself, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` instead.)
4. **Settings → Environment Variables**: add `ADMIN_PASSWORD` = a password only you know.
5. **Redeploy** so the new variables take effect.

Share `https://your-project.vercel.app` with colleagues. Open `https://your-project.vercel.app/admin`
and enter your password to see the live leaderboard (it refreshes every 15 seconds).

## Before the party

- Do a test run: submit once from your phone, check `/admin`, then use **Clear all answers** (type RESET).
- Optional: add the real slides as `public/slides/slide-1.png` and `slide-2.png` (see the README there).
- When time is up, press **Close the game** on `/admin` so no more answers come in.

## Changing names or answers

- The name list players pick from is `NAMES` near the top of the script in `public/index.html`.
- The correct answers are `ANSWERS` in `api/_lib.js`. Scoring ignores capital letters and extra spaces.

## Notes

- Each name can submit only once (case-insensitive). If two colleagues share a first name, the second
  is asked to add a surname or initial.
- Results are only visible through `/api/results`, which needs your password. The answer key is never
  in the public page, so viewing the page source won't reveal it.
- Local testing: `npx vercel dev` (after `vercel link` and `vercel env pull`).
