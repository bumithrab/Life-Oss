create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default ''
);
create table habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  essential boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create table habit_logs (
  habit_id uuid not null,
  user_id uuid not null default auth.uid(),
  day date not null,
  primary key (habit_id, day),
  foreign key (habit_id, user_id) references habits (id, user_id) on delete cascade
);

alter table profiles enable row level security;
alter table habits enable row level security;
alter table habit_logs enable row level security;
create policy own on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy own on habits for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on habit_logs for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create function new_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function new_profile();
