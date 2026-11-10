// src/actions/museo-galeria.ts
"use server";

import { revalidatePath } from "next/cache";
import { museoFotoSchema, reorderMuseoSchema } from "@/lib/validations/museo-galeria";
import { logAdminAction } from "@/lib/admin-logger";
import { guardAction, type ActionResponse } from "@/lib/guard";

export async function upsertFotoMuseo(formData: FormData): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "UPSERT_MUSEO_GALERIA", table: "museo_galeria" });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const id = (formData.get("id") as string) || null;
    const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    raw.activo = raw.activo === "true" || raw.activo === "on";

    const validated = museoFotoSchema.safeParse(raw);
    if (!validated.success) {
      return { success: false, error: "Revisá los campos.", fieldErrors: validated.error.flatten().fieldErrors };
    }
    const d = validated.data;
    const payload = {
      imagen_url: d.imagen_url,
      titulo: d.titulo,
      epoca: d.epoca,
      descripcion: d.descripcion,
      alt_texto: d.alt_texto,
      orden: d.orden,
      activo: d.activo,
    };

    const { data: saved, error } = id
      ? await supabase.from("museo_galeria").update(payload).eq("id", id).select("id").single()
      : await supabase.from("museo_galeria").insert(payload).select("id").single();

    if (error || !saved) { console.error("[DB ERROR MUSEO GALERIA]:", error); return { success: false, error: "No se pudo guardar." }; }

    await logAdminAction(id ? "UPDATE_MUSEO_GALERIA" : "CREATE_MUSEO_GALERIA", "museo_galeria", user.id, { email: user.email }, saved.id);
    revalidatePath("/admin/museo");
    revalidatePath("/museo");
    return { success: true, newId: saved.id };
  } catch (e) { console.error("[MUSEO GALERIA FATAL]:", e); return { success: false, error: "Error inesperado." }; }
}

export async function deleteFotoMuseo(id: string): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "DELETE_MUSEO_GALERIA", table: "museo_galeria", targetId: id });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const { error } = await supabase.from("museo_galeria").update({ is_deleted: true }).eq("id", id);
    if (error) { console.error("[DB ERROR DELETE MUSEO GALERIA]:", error); return { success: false, error: "No se pudo eliminar." }; }

    await logAdminAction("SOFT_DELETE_MUSEO_GALERIA", "museo_galeria", user.id, { email: user.email }, id);
    revalidatePath("/admin/museo");
    revalidatePath("/museo");
    return { success: true };
  } catch (e) { console.error("[DELETE MUSEO GALERIA FATAL]:", e); return { success: false, error: "Error inesperado." }; }
}

export async function reorderMuseo(ordenados: { id: string; orden: number }[]): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "REORDER_MUSEO_GALERIA", table: "museo_galeria" });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const validated = reorderMuseoSchema.safeParse(ordenados);
    if (!validated.success) return { success: false, error: "Datos de orden inválidos." };

    const { error } = await supabase.rpc("reorder_museo_galeria", { items: validated.data });
    if (error) { console.error("[DB ERROR REORDER MUSEO]:", error); return { success: false, error: "Error al guardar el orden." }; }

    await logAdminAction("REORDER_MUSEO_GALERIA", "museo_galeria", user.id, { email: user.email, count: validated.data.length });
    revalidatePath("/admin/museo");
    revalidatePath("/museo");
    return { success: true };
  } catch (e) { console.error("[MUSEO GALERIA FATAL]:", e); return { success: false, error: "Error inesperado al reordenar." }; }
}