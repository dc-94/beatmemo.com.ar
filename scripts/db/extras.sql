-- scripts/db/extras.sql
-- SOLO LEE. Escribe el SQL que recrea lo que `supabase db dump` NO incluye:
--   1. triggers sobre auth.* que llaman a funciones nuestras
--      (por ejemplo, el que asigna el rol cuando alguien se loguea);
--   2. políticas RLS de Storage (quién puede subir cartas y audios).
begin transaction read only;
-- Vacío: así los nombres salen completos (public.x) y no dependen del contexto.
set local search_path to '';

select pg_get_triggerdef(t.oid) || ';'
from pg_trigger t
join pg_class c on c.oid = t.tgrelid
join pg_proc p on p.oid = t.tgfoid
where c.relnamespace = 'auth'::regnamespace
  and p.pronamespace = 'public'::regnamespace
  and not t.tgisinternal
order by t.tgname;

select format('create policy %I on %I.%I as %s for %s to %s%s%s;',
              policyname, schemaname, tablename, permissive, cmd,
              (select string_agg(case when r = 'public' then 'public' else quote_ident(r) end, ', ')
                 from unnest(roles) r),
              case when qual is not null then ' using (' || qual || ')' else '' end,
              case when with_check is not null then ' with check (' || with_check || ')' else '' end)
from pg_policies
where schemaname = 'storage'
order by tablename, policyname;

commit;
