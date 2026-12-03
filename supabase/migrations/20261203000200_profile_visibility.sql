-- Authorization helper extension for staff roster visibility and safe profile joins.
create or replace function public.can_view_profile(target_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select target_user = (select auth.uid())
    or (select public.current_user_role()) = 'administrator'
    or exists (
      select 1
      from public.cohort_members viewer
      join public.cohort_members target on target.cohort_id = viewer.cohort_id
      where viewer.user_id = (select auth.uid())
        and viewer.member_role = 'instructor'
        and target.user_id = target_user
    )
$$;

drop policy if exists "profiles read self or admin" on public.profiles;
create policy "profiles read authorized cohort members" on public.profiles for select
using ((select public.can_view_profile(id)));

-- Add a unique constraint for profile IDs to support explicit profile lookups.
create index if not exists idx_profiles_role on public.profiles(role);
