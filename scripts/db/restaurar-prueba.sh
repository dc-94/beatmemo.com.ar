#!/usr/bin/env bash
# scripts/db/restaurar-prueba.sh
# Restaura un backup en una base DESCARTABLE dentro de tu Mac y compara.
# Nunca se conecta a producción: no pide contraseña ni cadena de conexión.
#
#   bash scripts/db/restaurar-prueba.sh              → el último backup
#   bash scripts/db/restaurar-prueba.sh <carpeta>    → uno en particular
#   bash scripts/db/restaurar-prueba.sh --borrar     → elimina la base de prueba
set -euo pipefail
. "$(dirname "$0")/comun.sh"
requisitos

PRUEBA="$DESTINO/.prueba/btm-restore"
CONTENEDOR="supabase_db_btm-restore"

borrar() { [ ! -d "$PRUEBA" ] || $SUPABASE stop --no-backup --workdir "$PRUEBA" >/dev/null 2>&1 || true; rm -rf "$PRUEBA"; }

if [ "${1:-}" = "--borrar" ]; then borrar; echo "Base de prueba eliminada."; exit 0; fi

DIR="${1:-$(ls -d "$DESTINO"/20* 2>/dev/null | grep -v INCOMPLETO | tail -1 || true)}"
[ -n "$DIR" ] && [ -f "$DIR/schema.sql" ] || falla "no encontré un backup en ${DIR:-$DESTINO}."
echo "Probando: $DIR"

# ── 1. Base vacía, local ────────────────────────────────────────────────────
echo "1/3 Creando la base de prueba (la primera vez descarga imágenes, tarda)"
borrar
mkdir -p "$PRUEBA"
$SUPABASE init --yes --workdir "$PRUEBA" >/dev/null 2>&1 || falla "no se pudo preparar la base de prueba."
$SUPABASE db start --workdir "$PRUEBA" > "$DESTINO/.prueba/arranque.log" 2>&1 \
  || falla "la base de prueba no arrancó. Mirá $DESTINO/.prueba/arranque.log"

# ── 2. Restaurar: todo o nada ───────────────────────────────────────────────
echo "2/3 Restaurando"
docker exec -i "$CONTENEDOR" mkdir -p /tmp/btm
for f in roles.sql schema.sql data.sql extras.sql; do
  docker exec -i "$CONTENEDOR" sh -c "cat > /tmp/btm/$f" < "$DIR/$f"
done
# Lo que Supabase no deja correr al restaurar, porque lo administra Supabase y
# cada proyecto nuevo ya lo trae: el rol temporal del CLI, los ajustes de sus
# roles internos y los objetos cuyo dueño es supabase_admin.
docker exec -i "$CONTENEDOR" sh -c "sed -i -E -e '/cli_login_postgres/s/^/-- /' \
    -e '/^ALTER ROLE \"(supabase_[a-z_]+|pgbouncer|dashboard_user)\" /s/^/-- /' /tmp/btm/roles.sql &&
  sed -i -E -e '/^ALTER .* OWNER TO \"supabase_admin\";/s/^/-- /' /tmp/btm/schema.sql"
docker exec -i "$CONTENEDOR" sh -c "cat > /tmp/btm/antes.sql" < "$AQUI/antes-de-restaurar.sql"
# -b: si algo falla, muestra también la sentencia. replica: los triggers no se disparan mientras entran los datos.
docker exec -i "$CONTENEDOR" psql -U postgres -d postgres -Xqb --single-transaction -v ON_ERROR_STOP=1 \
  -f /tmp/btm/antes.sql -f /tmp/btm/roles.sql -f /tmp/btm/schema.sql \
  -c 'set session_replication_role = replica' -f /tmp/btm/data.sql \
  -c 'set session_replication_role = origin' -f /tmp/btm/extras.sql >/dev/null \
  || falla "el backup NO se pudo restaurar. Pasame el mensaje de arriba."

# ── 3. Comparar ─────────────────────────────────────────────────────────────
echo "3/3 Comparando con el inventario de producción"
docker exec -i "$CONTENEDOR" psql -U postgres -d postgres -XqAt -v ON_ERROR_STOP=1 \
  < "$AQUI/inventario.sql" > "$DESTINO/.prueba/inventario.txt"
echo
if diff "$DIR/inventario.txt" "$DESTINO/.prueba/inventario.txt"; then
  cat "$DIR/inventario.txt"
  echo
  echo "OK: el backup se restaura completo."
else
  falla "hay diferencias (< producción, > copia restaurada)."
fi
echo "La base de prueba sigue prendida. Para eliminarla: bash scripts/db/restaurar-prueba.sh --borrar"
