#!/usr/bin/env bash
# scripts/db/backup.sh
# Copia la base de producción a ~/Backups/beatmemo/<fecha>/. SOLO LEE la base.
#
#   bash scripts/db/backup.sh                  → base completa
#   bash scripts/db/backup.sh --con-archivos   → base + PDFs y audios de Storage
#
# Pide la cadena de conexión y la contraseña. No las guarda en ningún lado.
set -Eeuo pipefail
. "$(dirname "$0")/comun.sh"
requisitos

CON_ARCHIVOS=no
case "${1:-}" in
  "") ;;
  --con-archivos) CON_ARCHIVOS=si ;;
  *) falla "opción desconocida: $1" ;;
esac

# ── 1. Conexión ─────────────────────────────────────────────────────────────
echo "Supabase > Connect > Session pooler. Pegá la cadena tal cual, con [YOUR-PASSWORD]:"
read -r CADENA
echo "Contraseña de la base (no se ve mientras escribís):"
read -rs CLAVE
echo
[ -n "$CLAVE" ] || falla "la contraseña está vacía."

# Se arma con node para codificar bien símbolos como @ o # de la contraseña.
export CADENA CLAVE
URL="$(node -e '
  const u = new URL(process.env.CADENA.trim().replace("[YOUR-PASSWORD]", "x"));
  if (!/^postgres(ql)?:$/.test(u.protocol)) throw new Error("no es una cadena de Postgres");
  if (u.port === "6543") throw new Error("esa es la de Transaction pooler: usá Session pooler (puerto 5432)");
  u.password = encodeURIComponent(process.env.CLAVE);
  u.searchParams.set("sslmode", process.env.BTM_SSLMODE || "require");
  console.log(u.href);
' 2>&1)" || falla "la cadena de conexión no es válida: $(echo "$URL" | grep -m1 'Error:' || true)"
unset CLAVE
export URL

consultar() { docker run --rm -i -e URL postgres:17-alpine sh -c 'psql "$URL" -XqAt -v ON_ERROR_STOP=1' < "$1"; }

# ── 2. Carpeta ──────────────────────────────────────────────────────────────
umask 077   # solo tu usuario puede leer lo que se crea
DIR="$DESTINO/$(date +%Y-%m-%d_%H%M%S)"
mkdir -p "$DIR"
# Si algo falla a mitad de camino, la carpeta queda marcada como inservible.
trap 'mv "$DIR" "$DIR-INCOMPLETO" 2>/dev/null; echo "ERROR: backup incompleto en $DIR-INCOMPLETO" >&2' ERR

# ── 3. Copia ────────────────────────────────────────────────────────────────
echo "1/5 Inventario";              consultar "$AQUI/inventario.sql" > "$DIR/inventario.txt"
echo "2/5 Roles";                   $SUPABASE db dump --remote="$URL" -f "$DIR/roles.sql" --role-only
echo "3/5 Tablas, funciones y RLS"; $SUPABASE db dump --remote="$URL" -f "$DIR/schema.sql"
echo "4/5 Datos"
$SUPABASE db dump --remote="$URL" -f "$DIR/data.sql" --use-copy --data-only \
  -x storage.buckets_vectors -x storage.vector_indexes
echo "5/5 Triggers de auth y políticas de Storage"; consultar "$AQUI/extras.sql" > "$DIR/extras.sql"

for f in inventario.txt schema.sql data.sql; do
  [ -s "$DIR/$f" ] || { echo "ERROR: $f quedó vacío" >&2; false; }
done

# ── 4. Archivos de Storage (opcional) ───────────────────────────────────────
# La base solo guarda el NOMBRE de cada PDF y MP3. El archivo se baja aparte.
if [ "$CON_ARCHIVOS" = si ]; then
  echo "select json_build_object('bucket', o.bucket_id, 'nombre', o.name, 'publico', b.public,
          'bytes', coalesce((o.metadata->>'size')::bigint, 0))
        from storage.objects o join storage.buckets b on b.id = o.bucket_id
        where o.metadata is not null order by 1::text;" > "$DIR/.lista.sql"
  consultar "$DIR/.lista.sql" > "$DIR/archivos.jsonl"
  rm "$DIR/.lista.sql"
  node "$AQUI/bajar-archivos.mjs" "$DIR"
fi

trap - ERR
echo
echo "Listo: $DIR"
du -sh "$DIR" | cut -f1
echo "Ahora probalo: bash scripts/db/restaurar-prueba.sh"
