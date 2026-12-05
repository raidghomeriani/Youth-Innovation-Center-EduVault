create table if not exists public.eduvault_records (
  id uuid primary key default gen_random_uuid(),
  collection text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_eduvault_collection
  on public.eduvault_records (collection);

alter table public.eduvault_records enable row level security;

create policy "Allow public access for EduVault"
  on public.eduvault_records
  for all
  using (true)
  with check (true);

alter publication supabase_realtime add table public.eduvault_records;