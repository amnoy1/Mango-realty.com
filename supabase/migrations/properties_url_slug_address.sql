-- Amir 2026-12-24: the public address is street + number + city only, not the marketing title.
-- Same rule as addressSlug() in lib/property-url.ts. The trigger keeps the previous address, so it still redirects.
-- Four listings have the full address only in the title (short_code 1017, 1018, 1022, 1023).
begin;
with n as (
  select id, case short_code
      when 1017 then 'ארבל 138' when 1018 then 'הערבה 184' when 1022 then 'חרוב 27' when 1023 then 'הגליל'
      else street end || ' ' || city as address
  from properties where coalesce(trim(street), '') <> ''
)
update properties p
set url_slug = trim(both '-' from regexp_replace(regexp_replace(lower(n.address), '["''׳״`]', '', 'g'), '[^א-תa-z0-9]+', '-', 'g'))
from n where n.id = p.id;
commit;
