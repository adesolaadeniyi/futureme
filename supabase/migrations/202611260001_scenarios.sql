-- Optional persistence foundation. Apply and test in a private Supabase project first.
create table public.scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('career', 'move', 'housing')),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  years integer not null check (years between 1 and 30),
  inputs jsonb not null check (jsonb_typeof(inputs) = 'object' and octet_length(inputs::text) <= 8192),
  model_version text not null default '0.1.0',
  created_at timestamptz not null default now()
);
create index scenarios_user_created_idx on public.scenarios (user_id, created_at desc);
alter table public.scenarios enable row level security;
revoke all on table public.scenarios from public, anon, authenticated;
grant select, delete on table public.scenarios to authenticated;
grant insert (kind, title, years, inputs, model_version) on public.scenarios to authenticated;
grant update (kind, title, years, inputs, model_version) on public.scenarios to authenticated;
create policy scenario_select on public.scenarios for select to authenticated
  using ((select auth.uid()) = user_id);
create policy scenario_insert on public.scenarios for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy scenario_update on public.scenarios for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy scenario_delete on public.scenarios for delete to authenticated
  using ((select auth.uid()) = user_id);
