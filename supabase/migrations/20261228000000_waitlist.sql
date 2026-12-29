-- Sign-ups for the member pass. Written by the server only.
create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (char_length(email) <= 254),
  wish text check (char_length(wish) <= 200),
  created_at timestamptz not null default now()
);

-- Row level security with no policies: the public keys can neither read nor write.
alter table public.waitlist enable row level security;
revoke all on public.waitlist from anon, authenticated;
grant select, insert on public.waitlist to service_role;
