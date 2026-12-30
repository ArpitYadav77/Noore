-- Run once in the Supabase SQL editor.
create table if not exists public.projects (
  id uuid primary key,
  owner_id uuid not null,
  template_id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists projects_owner_idx on public.projects (owner_id, updated_at desc);
-- No policies on purpose: only the server, using the service role key, can read or write.
alter table public.projects enable row level security;

-- Public bucket for finished videos. File names are unguessable render ids.
insert into storage.buckets (id, name, public) values ('invitations', 'invitations', true) on conflict (id) do nothing;
