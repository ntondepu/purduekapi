create extension if not exists pgcrypto;

create table if not exists public.members (
  id text primary key,
  name text not null,
  family text not null default 'Unassigned',
  symbol text not null default '•',
  major text not null default 'TBD',
  year text not null default 'TBD',
  active boolean not null default true,
  points integer not null default 0,
  pos text not null default '50%',
  school_email text,
  personal_email text,
  phone text,
  photo_url text,
  photo_crop jsonb,
  bio text,
  hometown text,
  linked_in text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.families (
  name text primary key,
  symbol text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.member_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  member_id text not null references public.members(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (member_id)
);

create table if not exists public.roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('member', 'board', 'admin')),
  approved boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.board_positions (
  member_id text primary key references public.members(id) on delete cascade,
  title text not null,
  team text,
  sort_order integer not null default 0
);

create table if not exists public.lineage (
  little_member_id text not null references public.members(id) on delete cascade,
  big_member_id text not null references public.members(id) on delete cascade,
  primary key (little_member_id, big_member_id)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  month text,
  day text,
  time text,
  place text,
  type text not null check (type in ('Public', 'Internal')),
  detail text,
  starts_at timestamptz,
  google_event_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null,
  target_type text,
  target_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.sync_logs (
  id bigint generated always as identity primary key,
  source text not null,
  status text not null,
  records_changed integer default 0,
  details jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.public_members (
  id text primary key references public.members(id) on delete cascade,
  name text not null,
  family text not null,
  symbol text not null,
  major text not null,
  year text not null,
  active boolean not null default true,
  points integer not null default 0,
  pos text not null default '50%',
  school_email text,
  photo_url text,
  photo_crop jsonb,
  bio text,
  hometown text,
  linked_in text
);

alter table public.members enable row level security;
alter table public.families enable row level security;
alter table public.member_accounts enable row level security;
alter table public.roles enable row level security;
alter table public.board_positions enable row level security;
alter table public.lineage enable row level security;
alter table public.events enable row level security;
alter table public.audit_logs enable row level security;
alter table public.sync_logs enable row level security;
alter table public.public_members enable row level security;

create or replace function public.is_approved_role(required_role text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.roles
    where user_id = auth.uid()
      and approved = true
      and (
        role = required_role
        or (required_role = 'member' and role in ('member', 'board', 'admin'))
        or (required_role = 'board' and role in ('board', 'admin'))
        or (required_role = 'admin' and role = 'admin')
      )
  );
$$;

create policy "Public can read public member directory"
  on public.public_members for select
  using (true);

create policy "Approved members can read full roster records"
  on public.members for select
  to authenticated
  using (public.is_approved_role('member'));

create policy "Public can read families"
  on public.families for select
  using (true);

create policy "Public can read board positions"
  on public.board_positions for select
  using (true);

create policy "Public can read lineage"
  on public.lineage for select
  using (true);

create policy "Public can read public events"
  on public.events for select
  using (type = 'Public');

create policy "Members can read internal events"
  on public.events for select
  to authenticated
  using (public.is_approved_role('member'));

create policy "Board can manage events"
  on public.events for all
  to authenticated
  using (public.is_approved_role('board'))
  with check (public.is_approved_role('board'));

create policy "Board can manage families"
  on public.families for all
  to authenticated
  using (public.is_approved_role('board'))
  with check (public.is_approved_role('board'));

create policy "Board can manage members"
  on public.members for all
  to authenticated
  using (public.is_approved_role('board'))
  with check (public.is_approved_role('board'));

create policy "Members can read own account link"
  on public.member_accounts for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can read own role"
  on public.roles for select
  to authenticated
  using (user_id = auth.uid());

create policy "Admins can manage roles"
  on public.roles for all
  to authenticated
  using (public.is_approved_role('admin'))
  with check (public.is_approved_role('admin'));

create policy "Admins can read audit logs"
  on public.audit_logs for select
  to authenticated
  using (public.is_approved_role('admin'));

create policy "Board can read sync logs"
  on public.sync_logs for select
  to authenticated
  using (public.is_approved_role('board'));

create or replace function public.handle_new_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_member_id text;
begin
  requested_member_id := coalesce(new.raw_user_meta_data->>'member_id', '');

  if requested_member_id <> '' then
    insert into public.member_accounts (user_id, member_id)
    values (new.id, requested_member_id)
    on conflict (member_id) do nothing;
  end if;

  insert into public.roles (user_id, role, approved)
  values (new.id, 'member', true)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_member();
