-- Soul Talk: run this once in Supabase → SQL Editor → New query → Run.
create extension if not exists pgcrypto;

create table if not exists public.submissions (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  form_type  text not null check (form_type in ('contact','member','sponsor','program','newsletter')),
  name       text,
  email      text not null,
  phone      text,
  details    jsonb not null default '{}'::jsonb,   -- extra answers (message, interest, organisation, ...)
  status     text not null default 'new' check (status in ('new','read','replied','archived'))
);

create index if not exists submissions_type_created_idx on public.submissions (form_type, created_at desc);
create index if not exists submissions_email_idx on public.submissions (lower(email));

-- Lock the table: nobody can read or write it from the browser.
-- Only the server (using your secret key) can, through /api/submit.
alter table public.submissions enable row level security;
