-- Remove broad public access that could expose private member fields.
drop policy if exists "Public can read public members" on public.members;

drop policy if exists "Approved members can read full roster records" on public.members;
create policy "Approved members can read full roster records"
  on public.members for select
  to authenticated
  using (public.is_approved_role('member'));

drop policy if exists "Public can read public member directory" on public.public_members;
create policy "Public can read public member directory"
  on public.public_members for select
  using (true);

-- Do not allow a user to create or change role assignments.
revoke insert, update, delete on public.roles from authenticated;
revoke all on public.member_accounts from anon;
