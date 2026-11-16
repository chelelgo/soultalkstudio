-- Soul Talk payments and tickets: run once in Supabase → SQL Editor (after schema.sql).
create table if not exists public.orders (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),
  kind                text not null default 'tickets',
  event_id            int,
  items               jsonb not null,                 -- e.g. {"Early Bird": 2}
  amount              int not null check (amount >= 0),
  attendee            jsonb not null,                 -- name, email, phone, why
  pay_phone           text,
  status              text not null default 'pending' check (status in ('pending','paid','failed','cancelled','expired')),
  poll_token          text not null,
  merchant_request_id text,
  checkout_request_id text unique,
  mpesa_receipt       text,
  result_code         int,
  result_desc         text,
  paid_at             timestamptz
);
create table if not exists public.tickets (
  id             text primary key,                    -- e.g. ST-2026-48213
  created_at     timestamptz not null default now(),
  order_id       uuid references public.orders(id),
  event_id       int not null,
  event_title    text not null,
  venue          text,
  event_date     text,
  attendee_name  text not null,
  attendee_email text not null,
  attendee_phone text,
  tier           text not null,
  qty            int not null check (qty > 0),
  amount         int not null,
  checked_in     boolean not null default false,
  checked_in_at  timestamptz
);
create index if not exists orders_status_idx on public.orders (status, created_at desc);
create index if not exists tickets_event_idx on public.tickets (event_id);
create index if not exists tickets_email_idx on public.tickets (lower(attendee_email));
alter table public.orders enable row level security;
alter table public.tickets enable row level security;
-- No policies: only your server (secret key) can read or write these tables.
