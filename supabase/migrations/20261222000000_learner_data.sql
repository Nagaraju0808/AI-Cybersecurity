-- Learner data. Every row belongs to one user, and Row Level Security is on for every table.
create function public.stamp_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- rev and server_at are set only here. The website uses rev to notice that a row
  -- was changed on another device, so that no copy is lost.
  if tg_op = 'UPDATE' then
    new.rev := old.rev + 1; new.user_id := old.user_id; new.id := old.id;
  else
    new.rev := 1;
  end if;
  new.server_at := clock_timestamp();
  return new;
end $$;
revoke execute on function public.stamp_row() from public, anon, authenticated;

create table public.settings (
  name text not null default '' check (length(name) <= 80),
  start_date date,
  theme text not null default 'system' check (theme in ('system','light','dark')),
  status text not null default 'active' check (status in ('active','paused','stopped')),
  status_reason text not null default '' check (length(status_reason) <= 500),
  status_since date,
  resume_on date,
  last_day int check (last_day between 1 and 240),
  last_section text not null default '' check (length(last_section) <= 60)
);
create table public.day_progress (
  day int not null check (day between 1 and 240),
  done boolean not null default false,
  done_at timestamptz
);
create table public.quiz_results (
  day int not null check (day between 1 and 240),
  score int not null check (score between 0 and total),
  total int not null check (total between 1 and 50),
  answers jsonb not null default '[]',
  taken_at timestamptz not null
);
create table public.notes (
  day int not null check (day between 1 and 240),
  body text not null default '' check (length(body) <= 100000),
  is_copy boolean not null default false
);
create table public.checklist_items (
  done boolean not null default false
);
create table public.project_links (
  url text not null default '' check (url = '' or url ~ '^https://github[.]com/')
);
create table public.job_applications (
  company text not null check (length(company) between 1 and 200),
  role text not null default '' check (length(role) <= 200),
  link text not null default '' check (link = '' or link ~ '^https?://'),
  applied_on date,
  status text not null default 'saved' check (status in ('saved','applied','interview','offer','rejected','closed')),
  notes text not null default '' check (length(notes) <= 5000)
);

-- The same columns and the same rules for all seven tables.
do $$
declare t text;
begin
  foreach t in array array['settings','day_progress','quiz_results','notes','checklist_items','project_links','job_applications'] loop
    execute format($f$
      alter table public.%1$I
        add column user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
        add column id text not null check (length(id) between 1 and 100),
        add column deleted boolean not null default false,
        add column updated_at timestamptz not null default now(),
        add column rev bigint not null default 1,
        add column server_at timestamptz not null default now(),
        add primary key (user_id, id);
      create index %2$I on public.%1$I (user_id, server_at);
      create trigger stamp before insert or update on public.%1$I
        for each row execute function public.stamp_row();
      alter table public.%1$I enable row level security;
      revoke all on public.%1$I from anon, authenticated;
      grant select, insert, update on public.%1$I to authenticated;
      create policy "read own" on public.%1$I for select to authenticated
        using ((select auth.uid()) = user_id);
      create policy "add own" on public.%1$I for insert to authenticated
        with check ((select auth.uid()) = user_id);
      create policy "change own" on public.%1$I for update to authenticated
        using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
    $f$, t, t || '_sync');
  end loop;
end $$;
