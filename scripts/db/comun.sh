# scripts/db/comun.sh
# Lo que comparten backup.sh y restaurar-prueba.sh. No se ejecuta solo.

AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# FUERA del repo a propósito: el backup tiene emails y sesiones de los admins.
DESTINO="${BTM_BACKUPS:-$HOME/Backups/beatmemo}"

# Versión fija: que un cambio del CLI no rompa el backup el día que lo necesites.
SUPABASE="npx --yes supabase@3.8.0"

falla() { echo "ERROR: $*" >&2; exit 1; }

requisitos() {
  command -v node >/dev/null || falla "falta Node."
  docker info >/dev/null 2>&1 || falla "Docker no está corriendo. Abrí Docker Desktop y probá de nuevo."
}
