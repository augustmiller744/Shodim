-- These helpers only validate input values. The schema is outside the Data API.
create schema if not exists shodim_private;
revoke all on schema shodim_private from public;

create function shodim_private.valid_event_text(value text, max_units integer)
returns boolean language sql immutable strict parallel safe set search_path = '' as $$
  -- Match String.trim() and the UTF-16 limits used by the browser and Next.js.
  select value ~ U&'[^\0009-\000D\0020\00A0\1680\2000-\200A\2028\2029\202F\205F\3000\FEFF]'
    and length(value) + length(regexp_replace(value, U&'[\0001-\FFFF]', '', 'g')) <= max_units;
$$;
revoke all on function shodim_private.valid_event_text(text, integer) from public;
grant usage on schema shodim_private to authenticated, service_role;
grant execute on function shodim_private.valid_event_text(text, integer) to authenticated, service_role;

alter table public.events
  add constraint events_text_valid check (
    shodim_private.valid_event_text(title, 120)
    and shodim_private.valid_event_text(venue, 120)
    and shodim_private.valid_event_text(stage, 120)
    and shodim_private.valid_event_text(description, 2000)
  ),
  add constraint events_slug_valid check (slug ~ '^[a-z0-9-]{1,100}$'),
  add constraint events_dates_valid check (
    array_ndims(days) = 1 and array_lower(days, 1) = 1
    and date '1000-01-01' <= all(days) and date '9999-12-31' >= all(days)
  );
