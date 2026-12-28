// src/actions/config-sitio.ts
"use server";

import { revalidatePath } from "next/cache";
import { configSitioSchema } from "@/lib/validations/config-sitio";
import { modoConstruccionSchema } from "@/lib/validations/construccion";
import { logAdminAction } from "@/lib/admin-logger";
import { guardAction, type ActionResponse } from "@/lib/guard";

export async function updateConfigSitio(formData: FormData): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "UPDATE_CONFIG", table: "config_sitio" });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    raw.banner_activo = raw.banner_activo === "true" || raw.banner_activo === "on";
    // horarios viaja como JSON string desde el form; lo parseamos.
    try {
      raw.horarios = raw.horarios ? JSON.parse(raw.horarios as string) : [];
    } catch {
      return { success: false, error: "Los horarios tienen un formato inválido." };
    }
    try {
      raw.museo_visitas = raw.museo_visitas ? JSON.parse(raw.museo_visitas as string) : undefined;
    } catch {
      return { success: false, error: "La config del museo tiene un formato inválido." };
    }

    const validated = configSitioSchema.safeParse(raw);
    if (!validated.success) {
      return { success: false, error: "Revisá los campos.", fieldErrors: validated.error.flatten().fieldErrors };
    }

    const d = validated.data;
    // Las columnas rooftop_* no van acá: se editan en /admin/rooftop. Si se
    // mandaran desde este formulario, cada guardado las borraría.
    const payload = {
      telefono_intl: d.telefono_intl || null,
      whatsapp_numero: d.whatsapp_numero || null,
      horarios: d.horarios,
      instagram_url: d.instagram_url || null,
      facebook_url: d.facebook_url || null,
      google_review_url: d.google_review_url || null,
      banner_activo: d.banner_activo,
      banner_mensaje: d.banner_mensaje || null,
      // El formulario manda la hora argentina sin zona; sin el -03:00 la base la leía en UTC.
      banner_vence: d.banner_vence ? `${d.banner_vence}:00-03:00` : null,
      museo_visitas: d.museo_visitas,
    };

    // UPDATE de la fila singleton (id=1). No se crea ni se borra.
    const { error } = await supabase.from("config_sitio").update(payload).eq("id", 1);
    if (error) {
      console.error("[DB ERROR CONFIG]:", error);
      return { success: false, error: "No se pudo guardar la configuración." };
    }

    await logAdminAction("UPDATE_CONFIG", "config_sitio", user.id, { email: user.email }, "1");

    // Revalida todo: el footer y el WhatsApp están en el layout, afectan todas las páginas.
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    console.error("[CONFIG FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}

/**
 * Prende o apaga el modo "en construcción". Va aparte de updateConfigSitio para
 * que guardar la configuración nunca lo cambie. Solo SUPERADMIN: además de este
 * control, la base lo rechaza por su cuenta (sql/001_en_construccion.sql).
 */
export async function cambiarModoConstruccion(input: { activo: boolean; palabra: string }): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "TOGGLE_CONSTRUCCION", table: "config_sitio", roles: ["SUPERADMIN"] });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const validated = modoConstruccionSchema.safeParse(input);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0]?.message ?? "Revisá los datos." };
    }
    const { activo } = validated.data;

    // El select confirma que la fila cambió: sin permiso, la base no da error,
    // devuelve cero filas.
    const { data, error } = await supabase
      .from("config_sitio")
      .update({ en_construccion: activo })
      .eq("id", 1)
      .select("id");
    if (error || !data?.length) {
      console.error("[DB ERROR CONSTRUCCION]:", error ?? "ninguna fila actualizada");
      return { success: false, error: "No se pudo cambiar el modo en construcción." };
    }

    await logAdminAction(
      activo ? "ACTIVAR_CONSTRUCCION" : "DESACTIVAR_CONSTRUCCION",
      "config_sitio", user.id, { email: user.email }, "1"
    );

    // Cambia el layout y qué páginas están abiertas: se renueva todo.
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
    return { success: true };
  } catch (e) {
    console.error("[CONSTRUCCION FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}
