-- Align the existing public.members table with the uploaded chapter roster schema.
-- Run this after the roster has been uploaded.

alter table public.members
  add column if not exists personal_email text,
  add column if not exists phone text,
  add column if not exists active boolean,
  add column if not exists pos text default '50%',
  add column if not exists photo_url text,
  add column if not exists photo_crop jsonb,
  add column if not exists bio text,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

-- Derive app fields from your real spreadsheet fields.
update public.members
set
  active = case
    when lower(coalesce(status, '')) in ('alumni', 'inactive', 'graduated') then false
    else true
  end,
  bio = coalesce(notes, bio),
  pos = coalesce(pos, '50%'),
  updated_at = now()
where active is null;

-- A member_id must be unique because it links authentication and board tools.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.members'::regclass
      and contype = 'u'
      and pg_get_constraintdef(oid) like '%(member_id)%'
  ) then
    alter table public.members
      add constraint members_member_id_key unique (member_id);
  end if;
end $$;

-- Rebuild public_members around member_id instead of the old id column.
drop table if exists public.public_members cascade;

create table public.public_members (
  member_id text primary key references public.members(member_id) on delete cascade,
  full_name text not null,
  preferred_name text,
  family text not null,
  majors text,
  minors text,
  graduation_date text,
  class_year text,
  status text,
  points text,
  school_email text,
  hometown text,
  linkedin text,
  notes text,
  photo_url text,
  photo_crop jsonb,
  active boolean not null default true,
  pos text not null default '50%',
  is_founder boolean not null default false,
  board_position text,
  committee_team text,
  public_profile_consent boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.public_members enable row level security;

drop policy if exists "Public can read public member directory" on public.public_members;
create policy "Public can read public member directory"
  on public.public_members for select
  using (public_profile_consent = true);

-- Initial public directory copy. Only opted-in members are visible publicly.
insert into public.public_members (
  member_id, full_name, preferred_name, family, majors, minors,
  graduation_date, class_year, status, points, school_email, hometown,
  linkedin, notes, photo_url, photo_crop, active, pos, is_founder,
  board_position, committee_team, public_profile_consent
)
select
  member_id,
  full_name,
  preferred_name,
  family,
  majors,
  minors,
  graduation_date,
  class_year,
  status,
  points,
  email,
  hometown,
  linkedin,
  notes,
  photo_url,
  photo_crop,
  coalesce(active, lower(coalesce(status, '')) not in ('alumni', 'inactive', 'graduated')),
  coalesce(pos, '50%'),
  coalesce(is_founder, false),
  board_position,
  committee_team,
  coalesce(public_profile_consent, false)
from public.members
on conflict (member_id) do update set
  full_name = excluded.full_name,
  preferred_name = excluded.preferred_name,
  family = excluded.family,
  majors = excluded.majors,
  minors = excluded.minors,
  graduation_date = excluded.graduation_date,
  class_year = excluded.class_year,
  status = excluded.status,
  points = excluded.points,
  school_email = excluded.school_email,
  hometown = excluded.hometown,
  linkedin = excluded.linkedin,
  notes = excluded.notes,
  photo_url = excluded.photo_url,
  photo_crop = excluded.photo_crop,
  active = excluded.active,
  pos = excluded.pos,
  is_founder = excluded.is_founder,
  board_position = excluded.board_position,
  committee_team = excluded.committee_team,
  public_profile_consent = excluded.public_profile_consent,
  updated_at = now();

-- Keep public_members synchronized whenever the source member row changes.
create or replace function public.sync_public_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.public_members (
    member_id, full_name, preferred_name, family, majors, minors,
    graduation_date, class_year, status, points, school_email, hometown,
    linkedin, notes, photo_url, photo_crop, active, pos, is_founder,
    board_position, committee_team, public_profile_consent
  )
  select
    new.member_id,
    new.full_name,
    new.preferred_name,
    new.family,
    new.majors,
    new.minors,
    new.graduation_date,
    new.class_year,
    new.status,
    new.points,
    new.email,
    new.hometown,
    new.linkedin,
    new.notes,
    new.photo_url,
    new.photo_crop,
    coalesce(new.active, lower(coalesce(new.status, '')) not in ('alumni', 'inactive', 'graduated')),
    coalesce(new.pos, '50%'),
    coalesce(new.is_founder, false),
    new.board_position,
    new.committee_team,
    coalesce(new.public_profile_consent, false)
  on conflict (member_id) do update set
    full_name = excluded.full_name,
    preferred_name = excluded.preferred_name,
    family = excluded.family,
    majors = excluded.majors,
    minors = excluded.minors,
    graduation_date = excluded.graduation_date,
    class_year = excluded.class_year,
    status = excluded.status,
    points = excluded.points,
    school_email = excluded.school_email,
    hometown = excluded.hometown,
    linkedin = excluded.linkedin,
    notes = excluded.notes,
    photo_url = excluded.photo_url,
    photo_crop = excluded.photo_crop,
    active = excluded.active,
    pos = excluded.pos,
    is_founder = excluded.is_founder,
    board_position = excluded.board_position,
    committee_team = excluded.committee_team,
    public_profile_consent = excluded.public_profile_consent,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists sync_public_member_on_change on public.members;
create trigger sync_public_member_on_change
after insert or update on public.members
for each row execute procedure public.sync_public_member();

-- Repoint account and board-position links to member_id.
do $$
declare
  constraint_name text;
begin
  if to_regclass('public.member_accounts') is not null then
    select c.conname into constraint_name
    from pg_constraint c
    where c.conrelid = 'public.member_accounts'::regclass
      and c.contype = 'f'
      and c.conkey = array[(select attnum from pg_attribute where attrelid = 'public.member_accounts'::regclass and attname = 'member_id')];

    if constraint_name is not null then
      execute format('alter table public.member_accounts drop constraint %I', constraint_name);
    end if;

    alter table public.member_accounts
      add constraint member_accounts_member_id_fkey
      foreign key (member_id) references public.members(member_id) on delete restrict;
  end if;

  if to_regclass('public.board_positions') is not null then
    select c.conname into constraint_name
    from pg_constraint c
    where c.conrelid = 'public.board_positions'::regclass
      and c.contype = 'f'
      and c.conkey = array[(select attnum from pg_attribute where attrelid = 'public.board_positions'::regclass and attname = 'member_id')];

    if constraint_name is not null then
      execute format('alter table public.board_positions drop constraint %I', constraint_name);
    end if;

    alter table public.board_positions
      add constraint board_positions_member_id_fkey
      foreign key (member_id) references public.members(member_id) on delete cascade;
  end if;
end $$;
