-- Read-only Supabase prelaunch audit. Run in the Supabase SQL Editor using an
-- administrator account. This file contains SELECT statements only; it does not
-- change policies, grants, roles, data, or storage configuration.
-- Review results against the actual deployed schema before making changes.

-- 1) Public and storage tables: RLS enabled/forced status and policy count.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced,
  count(p.policyname) as policy_count
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p
  on p.schemaname = n.nspname
 and p.tablename = c.relname
where c.relkind in ('r', 'p')
  and n.nspname in ('public', 'storage')
group by n.nspname, c.relname, c.relrowsecurity, c.relforcerowsecurity
order by n.nspname, c.relname;

-- 2) Policies for public and storage tables. Expressions are included so that
-- reviewers can check USING/WITH CHECK boundaries, not just policy names.
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check as with_check_expression
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;

-- 3) Explicit table privileges granted to browser-facing roles.
select
  table_schema,
  table_name,
  grantee,
  privilege_type,
  is_grantable
from information_schema.role_table_grants
where table_schema in ('public', 'storage')
  and grantee in ('anon', 'authenticated', 'PUBLIC')
order by table_schema, table_name, grantee, privilege_type;

-- 4) Storage bucket visibility and configured upload constraints. This does
-- not enumerate object names or user files.
select id as bucket_id, public, file_size_limit, allowed_mime_types
from storage.buckets
order by id;

-- 5) Trigger inventory for auth.users and public tables. Function bodies are
-- intentionally omitted; inspect implementation securely in the dashboard or
-- source control when a trigger is unexpected.
select
  n.nspname as schema_name,
  c.relname as table_name,
  t.tgname as trigger_name,
  p.proname as function_name,
  t.tgenabled as trigger_enabled
from pg_trigger t
join pg_class c on c.oid = t.tgrelid
join pg_namespace n on n.oid = c.relnamespace
join pg_proc p on p.oid = t.tgfoid
where not t.tgisinternal
  and ((n.nspname = 'auth' and c.relname = 'users') or n.nspname = 'public')
order by n.nspname, c.relname, t.tgname;
