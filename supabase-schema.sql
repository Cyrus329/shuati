create table if not exists public.user_learning_data (user_id uuid primary key references auth.users(id) on delete cascade, payload jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.user_learning_data enable row level security;
create policy "own data" on public.user_learning_data for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
