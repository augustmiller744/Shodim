create table public.saved_events (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  event_slug text not null references public.events(slug) on delete cascade,
  primary key (user_id, event_slug)
);
create index saved_events_slug_idx on public.saved_events(event_slug);
alter table public.saved_events enable row level security;
revoke all on public.saved_events from public, anon, authenticated;
grant select, delete, insert (event_slug) on public.saved_events to authenticated;
create policy saved_events_read on public.saved_events for select to authenticated
  using (user_id = (select auth.uid()));
create policy saved_events_add on public.saved_events for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy saved_events_remove on public.saved_events for delete to authenticated
  using (user_id = (select auth.uid()));
