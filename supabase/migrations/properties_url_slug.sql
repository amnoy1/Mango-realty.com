-- Amir 2026-12-23: the property's public address is in Hebrew, plus a short numeric link for WhatsApp.
-- `slug` stays untouched: it is the key that ties leads, conversations, sellers and broker deals to a property
-- (crm_leads, lead_conversations, crm_broker_deals) and the photo folder name in Storage. It is no longer shown.
--   url_slug       the public address, /properties/<url_slug>
--   short_code     /p/<short_code>, never changes
--   old_url_slugs  earlier public addresses, kept so links already sent keep working
begin;

create sequence if not exists properties_short_code_seq start 1001;
alter table properties
  add column if not exists url_slug text,
  add column if not exists short_code integer,
  add column if not exists old_url_slugs text[] not null default '{}';

-- Same rule as hebrewSlug() in lib/property-url.ts.
update properties
set url_slug = trim(both '-' from regexp_replace(regexp_replace(lower(title), '["''׳״`]', '', 'g'), '[^א-תa-z0-9]+', '-', 'g'))
where url_slug is null;
update properties set url_slug = slug where url_slug = '';

with o as (select id, 1000 + row_number() over (order by created_at, id) as n from properties where short_code is null)
update properties p set short_code = o.n from o where o.id = p.id;
select setval('properties_short_code_seq', (select max(short_code) from properties));

alter table properties alter column short_code set default nextval('properties_short_code_seq');
alter table properties alter column short_code set not null;
alter sequence properties_short_code_seq owned by properties.short_code;
create unique index if not exists properties_url_slug_key on properties (url_slug);
create unique index if not exists properties_short_code_key on properties (short_code);

create or replace function properties_keep_old_url_slug() returns trigger language plpgsql set search_path = public as $$
begin
  if old.url_slug is not null and new.url_slug is distinct from old.url_slug
     and not (old.url_slug = any (new.old_url_slugs)) then
    new.old_url_slugs := array_append(new.old_url_slugs, old.url_slug);
  end if;
  return new;
end $$;
drop trigger if exists trg_properties_old_url_slug on properties;
create trigger trg_properties_old_url_slug before update of url_slug on properties
  for each row execute function properties_keep_old_url_slug();

-- Lock (Amir 2026-12-24): the internal key and the short code can never change, not even by hand in Supabase.
create or replace function properties_lock_keys() returns trigger language plpgsql set search_path = public as $$
begin
  if new.slug is distinct from old.slug then
    raise exception 'properties.slug is the internal key of the property and cannot change. To change the page address, edit url_slug.';
  end if;
  if old.short_code is not null and new.short_code is distinct from old.short_code then
    raise exception 'properties.short_code cannot change: short links were already sent.';
  end if;
  return new;
end $$;
drop trigger if exists trg_properties_lock_keys on properties;
create trigger trg_properties_lock_keys before update on properties
  for each row execute function properties_lock_keys();

commit;
