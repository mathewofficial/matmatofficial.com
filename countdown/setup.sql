-- Run once in Supabase: SQL Editor, paste, Run.
create table countdowns (
  id text primary key check (id ~ '^[A-Za-z0-9]{7}$'),
  title text not null check (char_length(title) between 1 and 80),
  ends timestamptz not null
);
alter table countdowns enable row level security;
grant insert on countdowns to anon;
create policy "anyone can create" on countdowns for insert to anon with check (true);
-- Reading works only if you know the ID, so nobody can list all countdowns.
create function get_countdown(countdown_id text)
returns setof countdowns language sql security definer set search_path = public
as $$ select * from countdowns where id = countdown_id $$;
grant execute on function get_countdown(text) to anon;
