create table if not exists public.chart_workspaces (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null default 'My workspace',
 payload jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists chart_workspaces_user_updated_idx on public.chart_workspaces(user_id,updated_at desc);
alter table public.chart_workspaces enable row level security;
create policy "Users can read their own workspaces" on public.chart_workspaces for select to authenticated using ((select auth.uid())=user_id);
create policy "Users can create their own workspaces" on public.chart_workspaces for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Users can update their own workspaces" on public.chart_workspaces for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "Users can delete their own workspaces" on public.chart_workspaces for delete to authenticated using ((select auth.uid())=user_id);
grant select,insert,update,delete on public.chart_workspaces to authenticated;