// src/app/admin/(dashboard)/logs/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import LogsFilters from "@/components/admin/LogsFilters";
import LogsFiltersToggle from "@/components/admin/LogsFiltersToggle";
import { guardAction } from "@/lib/guard";
import { esAccion, textoAccion } from "@/lib/acciones-log";
import { entrada, isContenidoClave } from "@/lib/contenido-registro";
import { esSeccionRooftop, seccionRooftop } from "@/lib/rooftop-registro";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const ZONA = "America/Argentina/Buenos_Aires";

const diaAR = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long", year: "numeric" });
const horaAR = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-AR", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

// Los filtros vienen de la URL: cada uno se valida antes de llegar a la consulta.
function leerFiltros(sp: Record<string, string | string[] | undefined>) {
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : "");
  const fecha = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(get(k)) && !isNaN(Date.parse(get(k))) ? get(k) : "");
  return {
    page: Math.min(10_000, Math.max(1, parseInt(get("page"), 10) || 1)),
    action: esAccion(get("action")) ? get("action") : "",
    email: get("email").slice(0, 100),
    desde: fecha("desde"),
    hasta: fecha("hasta"),
  };
}

const texto = (v: unknown) => (typeof v === "string" && v ? v : null);

/** Un registro de la base, en palabras. */
function leerLog(log: { action_type: string; metadata: unknown }) {
  const m = (log.metadata && typeof log.metadata === "object" ? log.metadata : {}) as Record<string, unknown>;
  // Los intentos sin permiso llegan como UNAUTHORIZED_<lo que quiso hacer>.
  const alerta = log.action_type.startsWith("UNAUTHORIZED_");
  // En las invitaciones viejas, "email" era la persona invitada y no quien hizo el cambio.
  const invitacionVieja = ["DELETE_INVITE", "DENY_INVITE"].includes(log.action_type) && !m.target_email;
  const correo = texto(m.email);

  const rol = texto(m.nuevo_rol) ?? texto(m.rol);
  const clave = m.pagina ?? m.clave;
  const seccion = isContenidoClave(clave)
    ? `${entrada(clave).grupo ?? "Sitio"}, ${entrada(clave).nombre}`
    : esSeccionRooftop(m.seccion) ? seccionRooftop(m.seccion).nombre : null;
  const que =
    texto(m.item_nombre) ?? texto(m.show_titulo) ?? texto(m.promo_titulo) ?? texto(m.menu_nombre) ??
    texto(m.nombre) ?? texto(m.titulo) ?? texto(m.marca) ?? texto(m.target_email) ??
    (invitacionVieja ? correo : null) ?? seccion;

  return {
    alerta,
    accion: alerta ? "Intentó algo sin permiso" : textoAccion(log.action_type),
    detalle: [que, rol && (rol === "SUPERADMIN" ? "Superadmin" : rol === "CM" ? "Editor" : null)].filter(Boolean).join(", "),
    persona: !correo || correo === "UNKNOWN" || invitacionVieja ? "Sin identificar" : correo,
  };
}

export default async function LogsPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { page, action, email, desde, hasta } = leerFiltros(await searchParams);
  const hayFiltro = Boolean(action || email || desde || hasta);

  const guard = await guardAction({ intent: "VIEW_ADMIN_LOGS", table: "admin_logs", roles: ["SUPERADMIN"], limit: "none" });
  if (!guard.ok) redirect("/admin");

  // Los filtros van en la consulta a Postgres, no sobre el resultado.
  let query = guard.supabase
    .from("admin_logs")
    .select("id, action_type, metadata, created_at", { count: "exact" })
    .order("created_at", { ascending: false });

  if (action) query = query.eq("action_type", action);
  // Los comodines de ILIKE se escapan: "_" es común en un correo.
  if (email) query = query.ilike("metadata->>email", `%${email.replace(/[\\%_]/g, "\\$&")}%`);
  // -03:00: el día es el de Argentina. Sin eso, el filtro cortaba a las 21.
  if (desde) query = query.gte("created_at", `${desde}T00:00:00-03:00`);
  if (hasta) query = query.lte("created_at", `${hasta}T23:59:59.999-03:00`);

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) console.error("[LogsPage]", error.message);

  const logs = data ?? [];
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Conserva los filtros al cambiar de página.
  const pageUrl = (p: number) => {
    const next = new URLSearchParams(Object.entries({ action, email, desde, hasta }).filter(([, v]) => v));
    next.set("page", String(p));
    return `?${next.toString()}`;
  };

  const dias: { dia: string; filas: typeof logs }[] = [];
  for (const log of logs) {
    const dia = diaAR(log.created_at);
    const ultimo = dias[dias.length - 1];
    if (ultimo?.dia === dia) ultimo.filas.push(log);
    else dias.push({ dia, filas: [log] });
  }

  const pagina = "inline-flex min-h-11 items-center rounded bg-neutral-800 px-4 text-sm text-white transition-colors hover:bg-neutral-700";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-xl text-white md:text-2xl">Historial de actividad</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Quién cambió qué, y cuándo. {total === 1 ? "Hay 1 registro" : `Hay ${total.toLocaleString("es-AR")} registros`}
          {hayFiltro ? " con estos filtros." : "."}
        </p>
      </header>

      <LogsFiltersToggle hayFiltro={hayFiltro}>
        <LogsFilters currentAction={action} currentEmail={email} currentDesde={desde} currentHasta={hasta} />
      </LogsFiltersToggle>

      {logs.length === 0 && (
        <p className="py-8 text-neutral-400">
          {error ? "No se pudo leer el historial. Recargá la página." : hayFiltro ? "No hay registros con estos filtros." : "Todavía no hay registros."}
        </p>
      )}

      {dias.map(({ dia, filas }) => (
        <section key={dia}>
          <h2 className="mb-1 text-sm text-neutral-400 first-letter:uppercase">{dia}</h2>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {filas.map((log) => {
              const { accion, detalle, persona, alerta } = leerLog(log);
              return (
                <li key={log.id} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 py-3 md:grid-cols-[3.25rem_minmax(0,1fr)_minmax(0,18rem)]">
                  <time dateTime={log.created_at} className="text-sm tabular-nums text-neutral-400">{horaAR(log.created_at)}</time>
                  <p className={`text-sm ${alerta ? "text-amber-400" : "text-white"}`}>
                    {accion}
                    {detalle && <span className="text-neutral-400">: {detalle}</span>}
                  </p>
                  <p className="col-start-2 break-words text-sm text-neutral-400 md:col-start-3 md:text-right">{persona}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {totalPages > 1 && (
        <nav aria-label="Páginas del historial" className="flex items-center justify-between gap-3">
          <span className="text-sm text-neutral-400">Página {page} de {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && <Link href={pageUrl(page - 1)} className={pagina}>Más nuevos</Link>}
            {page < totalPages && <Link href={pageUrl(page + 1)} className={pagina}>Más viejos</Link>}
          </div>
        </nav>
      )}
    </div>
  );
}
