-- scripts/db/antes-de-restaurar.sql
-- Va SIEMPRE primero al restaurar, también en una restauración real.
--
-- Un proyecto nuevo de Supabase le da permiso a anon y authenticated sobre
-- todo lo que se crea en public. El backup no guarda "a esta función se le
-- quitó el permiso", así que sin este archivo las funciones cerradas (como
-- handle_delete_show) vuelven a quedar abiertas. Al final, schema.sql repone
-- los permisos por defecto de producción.
alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;
