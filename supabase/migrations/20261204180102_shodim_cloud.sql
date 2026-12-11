create table public.events (
  slug text primary key,
  title text not null check (length(title) between 1 and 120),
  genre text not null check (genre in ('Мюзикл', 'Концерт')),
  age text not null check (age in ('0+', '6+', '12+', '16+', '18+')),
  venue text not null check (length(venue) between 1 and 120),
  stage text not null check (length(stage) between 1 and 120),
  description text not null check (length(description) between 1 and 2000),
  cover text not null check (cover in ('sweeney.png','soul.png','jazz.png','placeholder.png')),
  "detailCover" text,
  price integer not null check (price between 1 and 1000000),
  days date[] not null check (cardinality(days) between 1 and 30 and array_position(days, null) is null),
  time text not null check (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  sort_order bigint generated always as identity,
  version integer not null default 1
);

create table public.site_settings (
  id integer primary key check (id = 1),
  heading text not null check (length(heading) between 1 and 80),
  city text not null check (length(city) between 1 and 50),
  version integer not null default 1
);

alter table public.events enable row level security;
alter table public.site_settings enable row level security;
revoke all on public.events, public.site_settings from public, anon, authenticated;
grant select on public.events, public.site_settings to anon, authenticated;
grant insert (slug,title,genre,age,venue,stage,description,cover,price,days,time),
  update (title,genre,age,venue,stage,description,cover,price,days,time), delete
  on public.events to authenticated;
grant update (heading, city) on public.site_settings to authenticated;

create policy events_read on public.events for select to anon, authenticated using (true);
create policy settings_read on public.site_settings for select to anon, authenticated using (true);
create policy events_add on public.events for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'shodim_role') = 'admin');
create policy events_edit on public.events for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'shodim_role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'shodim_role') = 'admin');
create policy events_remove on public.events for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'shodim_role') = 'admin');
create policy settings_edit on public.site_settings for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'shodim_role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'shodim_role') = 'admin');

create function public.shodim_event_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  if old.cover is distinct from new.cover then new."detailCover" := null; end if;
  return new;
end;
$$;
create function public.shodim_settings_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  return new;
end;
$$;
revoke execute on function public.shodim_event_revision(), public.shodim_settings_revision() from public, anon, authenticated;
create trigger event_revision before update on public.events
  for each row execute function public.shodim_event_revision();
create trigger settings_revision before update on public.site_settings
  for each row execute function public.shodim_settings_revision();

insert into public.site_settings (id, heading, city) values (1, 'Афиша Москвы', 'Москва');
insert into public.events (slug,title,genre,age,venue,stage,description,cover,"detailCover",price,days,time) values
  ('sweeney-todd','Суини Тодд','Мюзикл','18+','Театр на Таганке','Основная сцена','Маньяк-цирюльник с Флит-стрит','sweeney.png','sweeney-detail.png',3500,'{2026-12-24,2026-12-26}','19:00'),
  ('night-soul','Ночной соул','Концерт','16+','Малый клуб','Клубная сцена','Камерный вечер соула с живым вокалом.','soul.png',null,4200,'{2026-12-25,2026-12-26,2026-12-27}','19:00'),
  ('jazz-after-six','Джаз после шести','Концерт','16+','Джаз-клуб','Малый зал','Вечер акустического джаза с контрабасом и фортепиано.','jazz.png',null,3800,'{2026-12-22,2026-12-23,2026-12-26}','19:00');
