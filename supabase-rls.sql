alter table public.stride_workspaces enable row level security;

grant select, insert, update on public.stride_workspaces to anon;
revoke delete on public.stride_workspaces from anon;

drop policy if exists "Lunara anon read" on public.stride_workspaces;
drop policy if exists "Lunara anon insert" on public.stride_workspaces;
drop policy if exists "Lunara anon update" on public.stride_workspaces;

create policy "Lunara anon read" on public.stride_workspaces
  for select to anon using (id = 'stride');

create policy "Lunara anon insert" on public.stride_workspaces
  for insert to anon with check (id = 'stride');

create policy "Lunara anon update" on public.stride_workspaces
  for update to anon using (id = 'stride') with check (id = 'stride');
