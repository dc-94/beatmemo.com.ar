// src/app/admin/(dashboard)/config/page.tsx
import { createClient } from "@/lib/supabase/server";
import ConfigClient from "@/components/admin/ConfigClient";
import ModoConstruccion from "@/components/admin/ModoConstruccion";

export const dynamic = "force-dynamic";

export default async function ConfigPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: config }, { data: yo }] = await Promise.all([
    supabase.from("config_sitio").select("*").eq("id", 1).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user?.id ?? "").maybeSingle(),
  ]);

  return (
    <div className="space-y-8">
      <ModoConstruccion activo={config?.en_construccion ?? false} puedeCambiar={yo?.role === "SUPERADMIN"} />
      <ConfigClient config={config} />
    </div>
  );
}
