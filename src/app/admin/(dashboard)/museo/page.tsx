export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import MuseoGaleriaClient from "@/components/admin/MuseoGaleriaClient";

export default async function MuseoAdminPage() {
  const supabase = await createClient();
  const { data: fotos } = await supabase
    .from("museo_galeria")
    .select("*")
    .eq("is_deleted", false)
    .order("orden", { ascending: true });

  return (
    <div className="space-y-6 max-w-3xl">
      <header>
        <h1 className="text-2xl font-serif text-white">Museo</h1>
        <p className="text-neutral-400 text-sm">Galería del recorrido histórico (bento). Subí, ordená y editá las fotos.</p>
      </header>
      <MuseoGaleriaClient fotos={fotos ?? []} />
    </div>
  );
}