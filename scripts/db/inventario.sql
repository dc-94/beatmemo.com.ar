-- scripts/db/inventario.sql
-- Cuenta lo que hay en la base. SOLO LEE.
-- Lo corren backup.sh (contra producción) y restaurar-prueba.sh (contra la
-- copia): si los dos resultados son iguales, la copia está completa.
begin transaction read only;

-- Filas de cada tabla propia (public).
select 'filas public.' || c.relname || ' = ' ||
       (xpath('/row/n/text()',
              query_to_xml(format('select count(*) as n from public.%I', c.relname), false, true, '')))[1]::text
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
order by c.relname;

select 'filas auth.users = ' || count(*) from auth.users;
select 'filas storage.objects = ' || count(*) from storage.objects;

-- La seguridad también se cuenta: una copia sin políticas RLS no sirve.
select 'tablas public con RLS = ' || count(*) from pg_class
where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and relrowsecurity;
select 'politicas ' || schemaname || ' = ' || count(*) from pg_policies
where schemaname in ('public', 'storage') group by schemaname order by schemaname;
select 'funciones public = ' || count(*) from pg_proc p
where p.pronamespace = 'public'::regnamespace
  -- Sin las que instala una extensión: no son nuestras.
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');
select 'funciones public que anon puede llamar = ' || count(*) from pg_proc p
where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute')
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');
select 'permisos de anon sobre tablas public = ' || count(*) from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'anon';
select 'triggers public = ' || count(*) from pg_trigger t join pg_class c on c.oid = t.tgrelid
where c.relnamespace = 'public'::regnamespace and not t.tgisinternal;
select 'triggers auth que llaman a public = ' || count(*) from pg_trigger t
join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
where c.relnamespace = 'auth'::regnamespace and p.pronamespace = 'public'::regnamespace;

commit;
