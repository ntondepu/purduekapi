-- Directory filtering: intended practice area ("type of law") per member.
-- Graduation date filtering uses the existing graduation_date / class_year fields.
--
-- Kept in a dedicated table so it works whether public_members,
-- member_directory, and profiles are tables or views, and so opted-in public
-- directories and the private member portal read the same source of truth.

create table if not exists public.member_interests (
  member_id text primary key,
  practice_interest text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.member_interests enable row level security;

-- The public directory may read declared practice interests. Names and contact
-- details remain governed by the existing public_members consent policy.
drop policy if exists "Public can read member practice interests" on public.member_interests;
create policy "Public can read member practice interests"
  on public.member_interests for select
  using (true);

-- Board and admin roles can set or correct any member's practice interest.
drop policy if exists "Board can manage member practice interests" on public.member_interests;
create policy "Board can manage member practice interests"
  on public.member_interests for all
  to authenticated
  using (public.is_approved_role('board'))
  with check (public.is_approved_role('board'));

-- A signed-in member can set the practice interest for their own linked roster
-- record from the profile page.
drop policy if exists "Members can manage own practice interest" on public.member_interests;
create policy "Members can manage own practice interest"
  on public.member_interests for all
  to authenticated
  using (
    exists (
      select 1
      from public.member_accounts ma
      where ma.member_id = member_interests.member_id
        and ma.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.member_accounts ma
      where ma.member_id = member_interests.member_id
        and ma.user_id = auth.uid()
    )
  );
