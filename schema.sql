-- Paste this whole file into Supabase > SQL Editor and press Run. Safe to run again.
create table if not exists public.entries (
  user_id   uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  day       text        not null check (day = 'profile' or day ~ '^\d{4}-\d{2}-\d{2}$'),
  key       text        not null check (length(key) <= 60),   -- 'plan', 'checkin', 'settings', 'q:squat', ...
  data      jsonb       not null check (pg_column_size(data) < 20000),
  edited_at timestamptz not null,                             -- when you made the change, on your device
  saved_at  timestamptz not null default now(),               -- when the database received it
  primary key (user_id, day, key)
);
create index if not exists entries_sync on public.entries (user_id, saved_at);

-- Newest edit wins: a device that was offline cannot overwrite something you changed later elsewhere.
create or replace function public.entries_keep_newest() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.edited_at < old.edited_at then return null; end if;
  new.saved_at := now();
  return new;
end $$;
drop trigger if exists entries_keep_newest on public.entries;
create trigger entries_keep_newest before insert or update on public.entries
  for each row execute function public.entries_keep_newest();

-- Only the signed-in owner can see or change a row. Anonymous visitors get nothing.
alter table public.entries enable row level security;
revoke all on public.entries from anon, authenticated;
grant select, insert, update, delete on public.entries to authenticated;
drop policy if exists "own rows" on public.entries;
create policy "own rows" on public.entries for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
