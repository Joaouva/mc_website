create table if not exists public.portfolio_content (
  id integer primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

create policy "Anyone can read portfolio content"
  on public.portfolio_content for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can insert portfolio content"
  on public.portfolio_content for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update portfolio content"
  on public.portfolio_content for update
  to authenticated
  using (true)
  with check (true);
