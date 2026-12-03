-- TechDojo Learner Tracker: PRD-backed relational model and authorization.
-- Apply in Supabase SQL Editor or with: supabase db push

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'learner' check (role in ('administrator','instructor','learner')),
  created_at timestamptz not null default now()
);

create table if not exists public.cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  starts_on date,
  ends_on date,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.cohort_members (
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null check (member_role in ('instructor','learner')),
  joined_at timestamptz not null default now(),
  primary key (cohort_id, user_id)
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  title text not null,
  session_at timestamptz not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('present','absent','excused')),
  marked_by uuid not null references public.profiles(id),
  marked_at timestamptz not null default now(),
  unique (session_id, learner_id)
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  title text not null,
  description text not null default '',
  due_at timestamptz not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid not null references public.milestones(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  deliverable_url text not null check (deliverable_url ~* '^https?://'),
  status text not null default 'submitted' check (status in ('submitted','reviewed')),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (milestone_id, learner_id)
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  instructor_id uuid not null references public.profiles(id),
  body text not null check (length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_cohort_members_user on public.cohort_members(user_id);
create index if not exists idx_sessions_cohort_date on public.sessions(cohort_id, session_at desc);
create index if not exists idx_attendance_learner on public.attendance(learner_id);
create index if not exists idx_milestones_cohort_due on public.milestones(cohort_id, due_at);
create index if not exists idx_submissions_learner on public.submissions(learner_id);

-- Never trust a role supplied in signup metadata. New accounts are learners;
-- promote trusted staff explicitly from the Supabase SQL editor.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'learner')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create or replace function public.is_cohort_member(target_cohort uuid, allowed_roles text[] default array['instructor','learner'])
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.cohort_members cm
    where cm.cohort_id = target_cohort
      and cm.user_id = (select auth.uid())
      and cm.member_role = any(allowed_roles)
  )
$$;

alter table public.profiles enable row level security;
alter table public.cohorts enable row level security;
alter table public.cohort_members enable row level security;
alter table public.sessions enable row level security;
alter table public.attendance enable row level security;
alter table public.milestones enable row level security;
alter table public.submissions enable row level security;
alter table public.feedback enable row level security;

-- Profiles: users see their own profile; administrators can manage all profiles.
create policy "profiles read self or admin" on public.profiles for select
using (id = (select auth.uid()) or (select public.current_user_role()) = 'administrator');
create policy "profiles admin manage" on public.profiles for all
using ((select public.current_user_role()) = 'administrator')
with check ((select public.current_user_role()) = 'administrator');

-- Cohorts and membership are controlled by administrators.
create policy "cohorts read assigned" on public.cohorts for select
using ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(id)));
create policy "cohorts admin manage" on public.cohorts for all
using ((select public.current_user_role()) = 'administrator')
with check ((select public.current_user_role()) = 'administrator');
create policy "members read own cohort" on public.cohort_members for select
using (user_id = (select auth.uid())
  or (select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id, array['instructor'])));
create policy "members admin manage" on public.cohort_members for all
using ((select public.current_user_role()) = 'administrator')
with check ((select public.current_user_role()) = 'administrator');

-- Sessions are visible to cohort members; instructors and admins manage them.
create policy "sessions read cohort" on public.sessions for select
using ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id)));
create policy "sessions staff manage" on public.sessions for all
using ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id, array['instructor'])))
with check ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id, array['instructor'])));

-- Attendance can only be written by an instructor assigned to the session cohort or an admin.
create policy "attendance learner or staff read" on public.attendance for select
using (learner_id = (select auth.uid())
  or (select public.current_user_role()) = 'administrator'
  or exists (select 1 from public.sessions s
    where s.id = session_id and public.is_cohort_member(s.cohort_id, array['instructor'])));
create policy "attendance staff insert" on public.attendance for insert
with check ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(
    (select s.cohort_id from public.sessions s where s.id = session_id),
    array['instructor'])));
create policy "attendance staff update" on public.attendance for update
using ((select public.current_user_role()) = 'administrator'
  or exists (select 1 from public.sessions s
    where s.id = session_id and public.is_cohort_member(s.cohort_id, array['instructor'])))
with check ((select public.current_user_role()) = 'administrator'
  or exists (select 1 from public.sessions s
    where s.id = session_id and public.is_cohort_member(s.cohort_id, array['instructor'])));

-- Milestones are visible to enrolled learners and instructors; staff create/update them.
create policy "milestones read cohort" on public.milestones for select
using ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id)));
create policy "milestones staff manage" on public.milestones for all
using ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id, array['instructor'])))
with check ((select public.current_user_role()) = 'administrator'
  or (select public.is_cohort_member(cohort_id, array['instructor'])));

-- Learners may create/update only their own deliverable links. Staff can review.
create policy "submissions learner and staff read" on public.submissions for select
using (learner_id = (select auth.uid())
  or (select public.current_user_role()) = 'administrator'
  or exists (select 1 from public.milestones m
    where m.id = milestone_id and public.is_cohort_member(m.cohort_id, array['instructor'])));
create policy "submissions learner insert" on public.submissions for insert
with check (learner_id = (select auth.uid())
  and exists (select 1 from public.milestones m
    where m.id = milestone_id and public.is_cohort_member(m.cohort_id, array['learner'])));
create policy "submissions learner update own" on public.submissions for update
using (learner_id = (select auth.uid()) and status = 'submitted')
with check (learner_id = (select auth.uid()) and status = 'submitted'
  and exists (select 1 from public.milestones m
    where m.id = milestone_id and public.is_cohort_member(m.cohort_id, array['learner'])));
create policy "submissions staff review update" on public.submissions for update
using ((select public.current_user_role()) = 'administrator'
  or exists (select 1 from public.milestones m
    where m.id = milestone_id and public.is_cohort_member(m.cohort_id, array['instructor'])))
with check ((select public.current_user_role()) = 'administrator'
  or exists (select 1 from public.milestones m
    where m.id = milestone_id and public.is_cohort_member(m.cohort_id, array['instructor'])));

create policy "feedback learner and staff read" on public.feedback for select
using ((select public.current_user_role()) = 'administrator'
  or instructor_id = (select auth.uid())
  or exists (select 1 from public.submissions sub
    where sub.id = submission_id and sub.learner_id = (select auth.uid())));
create policy "feedback instructor insert" on public.feedback for insert
with check (instructor_id = (select auth.uid())
  and exists (
    select 1 from public.submissions sub
    join public.milestones m on m.id = sub.milestone_id
    where sub.id = submission_id
      and public.is_cohort_member(m.cohort_id, array['instructor'])
  ));
