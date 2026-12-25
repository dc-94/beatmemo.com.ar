// src/app/admin/(dashboard)/menus/page.tsx
import { createClient } from "@/lib/supabase/server";
import MenusClient from "@/components/admin/MenusClient";

export const dynamic = "force-dynamic";

export default async function MenusPage() {
  const supabase = await createClient();

  const { data: menus, error } = await supabase
    .from("menus")
    .select("*")
    .eq("is_deleted", false)
    .order("orden", { ascending: true })
    .order("id", { ascending: true }); // desempata: dos con el mismo orden no se cruzan

  // Sin esto, una consulta fallida se veía como "No hay cartas cargadas".
  if (error) {
    console.error("[MenusPage]", error.message);
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-white">Cartas y Menús</h1>
        <p className="text-red-400 text-sm">No se pudieron leer las cartas. Recargá la página en un momento.</p>
      </div>
    );
  }

  return <MenusClient menus={menus ?? []} />;
}