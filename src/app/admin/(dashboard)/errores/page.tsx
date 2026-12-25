// src/app/admin/(dashboard)/errores/page.tsx
import { guardAction } from "@/lib/guard";
import { redirect } from "next/navigation";
import ErroresClient from "@/components/admin/ErroresClient";

export const dynamic = "force-dynamic";

export default async function ErroresPage() {
  // CM y SUPERADMIN pueden VER. El botón de resolver se condiciona por rol
  // adentro del cliente, y el action marcarErrorResuelto ya exige SUPERADMIN.
  const guard = await guardAction({
    intent: "VIEW_SYSTEM_ERRORS",
    table: "system_errors",
    roles: ["SUPERADMIN", "CM"],
    limit: "none",
    
  });

  if (!guard.ok) redirect("/admin");

  const { supabase, role } = guard;

  const { data: errores, error } = await supabase
    .from("system_errors")
    .select("id, error_message, stack_trace, dedup_key, resolved, resolved_at, created_at, veces, ultimo_visto, url, ocurrencias")
    .order("resolved", { ascending: true })
    .order("ultimo_visto", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  // Sin esto, una consulta fallida se veía como "No hay errores. Todo funcionando".
  if (error) {
    console.error("[ErroresPage]", error.message);
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-serif text-white">Errores del Sistema</h1>
        <p className="text-red-400 text-sm">No se pudo leer el registro: {error.message}</p>
      </div>
    );
  }

  return <ErroresClient errores={errores ?? []} rol={role} />;
}