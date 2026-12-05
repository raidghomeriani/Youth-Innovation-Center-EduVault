create table if not exists public.eduvault_records (
  id uuid primary key default gen_random_uuid(),
  collection text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_eduvault_collection
  on public.eduvault_records (collection);

alter table public.eduvault_records enable row level security;

drop policy if exists "Allow public access for EduVault" on public.eduvault_records;

create policy "Allow public access for EduVault"
  on public.eduvault_records
  for all
  using (true)
  with check (true);

-- Table-level privileges are required in addition to RLS policies.
-- Without these, the anon/authenticated roles get "permission denied".
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
  on public.eduvault_records
  to anon, authenticated;

do $$
begin
  alter publication supabase_realtime add table public.eduvault_records;
exception
  when duplicate_object then null;
end $$;
