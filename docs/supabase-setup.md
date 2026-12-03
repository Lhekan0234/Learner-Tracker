# Supabase setup — Learner Tracker

The PRD requires real role permissions and persistent cohort, attendance, milestone, submission and feedback data. The project is prepared to use Supabase for Auth + PostgreSQL; it is not connected until you supply a project URL and anon key.

## 1. Create the project
1. Create a Supabase project.
2. In Project Settings → API, copy the Project URL and anon/public key.
3. Add both to Vercel → Project → Settings → Environment Variables and to a local `.env.local` (use `.env.example` as the key template). Never commit real keys or a service-role key.

## 2. Apply the database
Run `supabase/migrations/20261203000100_learner_tracker.sql` in the Supabase SQL Editor. It creates:
- Profiles with Administrator, Instructor and Learner roles.
- Cohorts and cohort roster assignments.
- Sessions and Present / Absent / Excused attendance.
- Cohort milestones, learner URL submissions, review status and milestone-specific feedback.
- Row Level Security policies so learner accounts cannot edit attendance or administer cohorts.

New signups receive the Learner role regardless of submitted metadata. Promote trusted staff from SQL Editor only, after confirming their account:
```sql
update public.profiles set role = 'administrator'
where id = (select id from auth.users where email = 'admin@example.com');

update public.profiles set role = 'instructor'
where id = (select id from auth.users where email = 'instructor@example.com');
```
Replace the example emails with real staff account emails. Add instructors and learners to cohorts in `public.cohort_members`.

## 3. Configure authentication
In Supabase Authentication → URL Configuration, set the Site URL to your Vercel deployment and add the local and Vercel callback URLs to Redirect URLs. Enable email/password sign-in.

## 4. Acceptance checks against the PRD
- FR-1: Create one account for each role and verify role-scoped access.
- FR-2: Administrator creates a cohort and assigns learner/instructor membership.
- FR-3: Instructor selects a session and marks each roster member Present, Absent or Excused; verify marked X of Y and immediate status feedback.
- FR-4: Learner sees milestone title, description, due date, submission status and can submit an http(s) URL.
- FR-5: Instructor sees pending submissions, marks reviewed and attaches feedback to that submission/milestone.
- NFR-1: Test all primary flows at 390px and 600px widths; no horizontal overflow and tap-friendly controls.
- NFR-2: Verify UI feedback appears in under two seconds.
- NFR-3: Sign in as a learner and confirm database policies reject attendance writes and cohort administration.

## Important implementation note
The migration establishes the database contract and server-enforced permissions. Do not treat a client-side role selector as security. The UI must query the authenticated profile and rely on RLS for every protected operation. This setup is not complete until a real Supabase project is configured and end-to-end acceptance tests pass.
