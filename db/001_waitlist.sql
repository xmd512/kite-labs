-- Sign-ups for the member pass. Only the server can reach this database.
create table if not exists waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (char_length(email) <= 254),
  wish text check (char_length(wish) <= 200),
  created_at timestamptz not null default now()
)
