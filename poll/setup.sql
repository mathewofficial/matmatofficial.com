-- Run once in Supabase: SQL Editor, paste, Run.
create table polls (
  id text primary key default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  question text not null check (char_length(question) between 1 and 120),
  options text[] not null check (cardinality(options) between 2 and 6 and char_length(array_to_string(options, '')) <= 480)
);
create table poll_votes (
  poll_id text not null references polls(id) on delete cascade,
  choice int not null
);
-- No direct access to the tables: visitors can only use the three functions below.
alter table polls enable row level security;
alter table poll_votes enable row level security;

create function create_poll(question text, options text[])
returns text language sql security definer set search_path = public
as $$ insert into polls (question, options) values ($1, $2) returning id $$;

create function vote(wanted text, choice int)
returns void language sql security definer set search_path = public
as $$ insert into poll_votes (poll_id, choice)
      select id, $2 from polls where id = $1 and $2 >= 0 and $2 < cardinality(options) $$;

create function get_poll(wanted text)
returns json language sql security definer set search_path = public
as $$ select json_build_object('question', p.question, 'options', p.options, 'votes',
        (select json_agg((select count(*) from poll_votes v where v.poll_id = p.id and v.choice = i - 1) order by i)
         from generate_subscripts(p.options, 1) i))
      from polls p where p.id = wanted $$;

grant execute on function create_poll(text, text[]), vote(text, int), get_poll(text) to anon;
