// src/app/admin/(dashboard)/page.tsx
import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, Calendar, Check, ChevronRight, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { fechaEvento, hoyAR } from "@/utils/date";

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [agenda, cartas, errores] = await Promise.all([
    // Una sola consulta: el total de los que faltan y cuál es el próximo.
    supabase
      .from("eventos")
      .select("titulo, fecha, hora, ciclos(nombre)", { count: "exact" })
      .eq("is_deleted", false)
      .gte("fecha", hoyAR())
      .order("fecha", { ascending: true })
      .order("hora", { ascending: true })
      .limit(1),
    supabase.from("menus").select("id", { count: "exact", head: true }).eq("is_deleted", false).eq("activo", true),
    supabase.from("system_errors").select("id", { count: "exact", head: true }).eq("resolved", false),
  ]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-2xl font-bold text-white">Panel de Control</h1>
        <p className="text-neutral-400">¿Qué querés actualizar hoy?</p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Acceso
          href="/admin/shows"
          titulo="Agenda"
          accion="Actualizar cartelera de eventos"
          icono={<Calendar size={22} className="text-blue-400" />}
          {...estadoAgenda(agenda)}
        />
        <Acceso
          href="/admin/menus"
          titulo="Cartas"
          accion="Actualizar menú QR"
          icono={<FileText size={22} className="text-amber-400" />}
          {...estadoCartas(cartas)}
        />
        <Infraestructura errores={errores.error ? null : errores.count ?? 0} />
      </section>
    </div>
  );
}

interface Estado {
  dato: string;
  /** Algo que el público está viendo mal o vacío ahora mismo. */
  atencion?: boolean;
}

// Si una consulta falla se dice: un 0 inventado haría pensar que no hay nada cargado.
const SIN_DATOS: Estado = { dato: "No se pudo consultar", atencion: true };

interface Proximo {
  titulo: string | null;
  fecha: string;
  hora: string;
  ciclos: { nombre: string } | null;
}

function estadoAgenda({ data, count, error }: { data: unknown; count: number | null; error: unknown }): Estado {
  if (error) return SIN_DATOS;
  const [proximo] = (data ?? []) as Proximo[];
  if (!proximo) return { dato: "No hay eventos próximos cargados", atencion: true };

  const cuando = fechaEvento(proximo.fecha, proximo.hora).toLocaleDateString("es-AR", {
    weekday: "short", day: "numeric", month: "short", timeZone: "America/Argentina/Buenos_Aires",
  });
  // Un cultural puede no tener título propio: se identifica por su ciclo.
  const nombre = proximo.titulo || proximo.ciclos?.nombre || "Evento";
  return { dato: `${plural(count ?? 1, "próximo", "próximos")} · ${cuando}: ${nombre}` };
}

function estadoCartas({ count, error }: { count: number | null; error: unknown }): Estado {
  if (error) return SIN_DATOS;
  if (!count) return { dato: "El QR no tiene ninguna carta visible", atencion: true };
  return { dato: plural(count, "carta visible en el QR", "cartas visibles en el QR") };
}

const TARJETA =
  "group relative overflow-hidden flex items-center gap-4 min-h-28 p-5 rounded-xl border transition-colors " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white";

function Acceso({ href, titulo, accion, icono, dato, atencion }: Estado & {
  href: string;
  titulo: string;
  accion: string;
  icono: ReactNode;
}) {
  return (
    <Link href={href} className={`${TARJETA} bg-white/5 border-white/10 hover:bg-white/10`}>
      <span className="p-3 bg-white/5 rounded-lg shrink-0">{icono}</span>
      <span className="flex-1 min-w-0">
        <span className="block text-lg font-bold text-white">{titulo}</span>
        <span className="block text-sm text-neutral-300">{accion}</span>
        <span className={`block text-xs mt-1.5 line-clamp-2 ${atencion ? "text-amber-400" : "text-neutral-400"}`}>{dato}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-neutral-500 group-hover:text-white transition-colors" />
    </Link>
  );
}

/** `errores`: cuántos sin resolver, o null si no se pudo consultar (no es lo mismo que 0). */
function Infraestructura({ errores }: { errores: number | null }) {
  const ok = errores === 0;
  const color = ok
    ? "bg-green-950/40 border-green-900/60 hover:bg-green-950/70"
    : errores === null
      ? "bg-amber-950/30 border-amber-900/50 hover:bg-amber-950/50"
      : "bg-red-950/30 border-red-900/50 hover:bg-red-950/50";

  return (
    <Link href="/admin/errores" className={`${TARJETA} ${color}`}>
      {ok && (
        <Check aria-hidden="true" size={150} strokeWidth={2.5} className="absolute -right-4 -bottom-8 text-green-500/25" />
      )}
      {!ok && (
        <span className="p-3 bg-white/5 rounded-lg shrink-0">
          <AlertTriangle size={22} className={errores === null ? "text-amber-400" : "text-red-400"} />
        </span>
      )}
      <span className="relative flex-1 min-w-0">
        <span className="block text-lg font-bold text-white">Estado de infraestructura</span>
        <span className={`block text-sm ${ok ? "text-green-300" : errores === null ? "text-amber-300" : "text-red-300"}`}>
          {ok ? "Sin errores pendientes" : errores === null ? "No se pudo consultar" : `${plural(errores, "error", "errores")} sin resolver`}
        </span>
      </span>
      {!ok && <ChevronRight size={18} className="shrink-0 text-neutral-500 group-hover:text-white transition-colors" />}
    </Link>
  );
}
