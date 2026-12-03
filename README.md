# TechDojo Learner Tracker

A role-based cohort operations workspace aligned to the Product Pack PRD.

## PRD feature areas

- **Role-based access:** Supabase Auth with Administrator, Instructor and Learner profiles. New signups are learners; trusted staff roles are promoted by an administrator through Supabase.
- **Cohort and roster management:** Administrators create cohorts and assign registered accounts to instructor or learner rosters.
- **Session attendance:** Instructors create/select cohort sessions and mark learners Present, Absent or Excused. The roster shows live marked count and immediate status feedback.
- **Milestones and submissions:** Cohort members see milestone requirements and deadlines. Learners submit deliverable URLs and can see Submitted / Reviewed state and feedback.
- **Review queue:** Instructors review pending deliverable links and attach milestone-specific feedback.
- **At-risk overview:** Dashboard applies the PRD signal of at least two absences or an overdue milestone without a submission.
- **Responsive layout:** Core screens use a 600px breakpoint and full-width tap-friendly mobile controls.

## Stack

- Next.js 15.5.29, React 19.1.2, TypeScript
- Supabase Auth and PostgreSQL with Row Level Security

## Local setup

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set the Supabase project URL and anon/public key in `.env.local`. Do not commit real secrets and never expose a Supabase service-role key in browser code.

## Supabase setup

Follow [docs/supabase-setup.md](docs/supabase-setup.md) and apply all migrations in `supabase/migrations/` in filename order. The database migrations define profiles, cohort membership, sessions, attendance, milestones, submissions, feedback, and RLS authorization.

The app is not fully operational until a real Supabase project is connected, migrations are applied, users are created, staff roles are promoted, and cohort memberships are assigned.

## Validation

```bash
npm run typecheck
npm run build
```

Then run the PRD acceptance checks in [docs/supabase-setup.md](docs/supabase-setup.md), including role isolation, attendance write restrictions, mobile widths (390px and 600px), and the full submission/review flow.

## Submission links

- Repository: https://github.com/Lhekan0234/Learner-Tracker
- Deployment: https://the-learner-tracker.vercel.app/
- PRD implementation branch: feat/prd-complete-learner-tracker
- PR: created from the implementation branch (see GitHub pull requests)

## Learner-owned deliverables

Complete the engineering, AI-use and curriculum journals with your own actual decisions, test observations, and reflections. Do not claim tests were run unless you personally ran them or the CI workflow reports a successful result.
