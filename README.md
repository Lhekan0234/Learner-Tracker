# TechDojo Learner Tracker
A learner attendance and cohort-management frontend built for the Quest 2 submission.

## Features
- Dashboard with learner totals, average attendance and at-risk count.
- Learner directory with name filtering and individual profiles.
- Attendance marking for Present, Absent and Excused.
- Learner registration with name and Nigerian phone-number validation.
- Dynamic learner route with a not-found state and a dedicated `loading.tsx`.
- Plain JavaScript Sections A and B in `sections-a-b/`.

## Run locally
Requires Node.js 20 or newer.
```bash
npm install
npm run dev
```
Open http://localhost:3000. Run `npm run typecheck` and `npm run build`.

## Required route check
Open http://localhost:3000/learners/999. It should display **Learner not found**.

## Vercel deployment
Import `Lhekan0234/Learner-Tracker` into Vercel, choose Next.js, set the production branch to `master`, and deploy. A repository push does not itself create a Vercel deployment; the repository owner must connect the project in Vercel and verify that the deployment is Ready. Add the resulting production and preview URLs here.

## GitHub Pages — Sections A and B
The static exercise is in `sections-a-b/`. Enable Pages with a workflow that publishes this directory. Expected URL: `https://lhekan0234.github.io/Learner-Tracker/sections-a-b/`. Pages must be enabled in repository settings.

## Submission links
- Repository: https://github.com/Lhekan0234/Learner-Tracker
- Live Vercel deployment: https://the-learner-tracker.vercel.app/
- Pull request: https://github.com/Lhekan0234/Learner-Tracker/pull/2
- Vercel preview: Use the production deployment URL above unless a separate preview deployment URL is supplied.
- GitHub Pages Sections A and B: Pending confirmation that GitHub Pages is enabled and published.

## Discovery notes
See `docs/p1-scope.md`. Conversations are labelled **SIMULATED** and must not be represented as real interviews.

## Learner-owned items
Complete `docs/ai-use-journal-template.md` after reading and running the code. Your deliberate errors and exact console messages, no-AI drill answers, fixed-component explanation and weekly self-rating must reflect work you personally performed.