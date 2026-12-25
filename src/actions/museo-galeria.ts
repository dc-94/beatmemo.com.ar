// src/actions/museo-galeria.ts
"use server";

import { z } from "zod";
import { revalidarTabla } from "@/lib/revalidar";
import { museoFotoSchema, reorderMuseoSchema } from "@/lib/validations/museo-galeria";
import { logAdminAction } from "@/lib/admin-logger";
import { guardAction, type ActionResponse } from "@/lib/guard";

const TABLA = "museo_galeria";
const idSchema = z.uuid();

export async function upsertFotoMuseo(formData: FormData): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "UPSERT_MUSEO_GALERIA", table: TABLA });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const id = (formData.get("id") as string) || null;
    if (id && !idSchema.safeParse(id).success) return { success: false, error: "Foto inválida." };

    const raw = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    raw.activo = raw.activo === "true" || raw.activo === "on";

    const validated = museoFotoSchema.safeParse(raw);
    if (!validated.success) {
      return { success: false, error: "Revisá los campos.", fieldErrors: validated.error.flatten().fieldErrors };
    }
    const datos = validated.data;

    let guardada;
    if (id) {
      guardada = await supabase.from(TABLA).update(datos).eq("id", id).eq("is_deleted", false).select("id").single();
    } else {
      // Foto nueva: va al final del recorrido.
      const ultima = await supabase
        .from(TABLA)
        .select("orden")
        .eq("is_deleted", false)
        .order("orden", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (ultima.error) {
        console.error("[DB ERROR MUSEO]:", ultima.error);
        return { success: false, error: "No se pudo guardar." };
      }
      guardada = await supabase
        .from(TABLA)
        .insert({ ...datos, orden: (ultima.data?.orden ?? 0) + 1 })
        .select("id")
        .single();
    }

    if (guardada.error || !guardada.data) {
      console.error("[DB ERROR MUSEO]:", guardada.error);
      return { success: false, error: "No se pudo guardar." };
    }

    await logAdminAction(id ? "UPDATE_MUSEO_GALERIA" : "CREATE_MUSEO_GALERIA", TABLA, user.id, { email: user.email }, guardada.data.id);
    revalidarTabla(TABLA);
    return { success: true };
  } catch (e) {
    console.error("[MUSEO FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}

export async function deleteFotoMuseo(id: string): Promise<ActionResponse> {
  try {
    if (!idSchema.safeParse(id).success) return { success: false, error: "Foto inválida." };

    const guard = await guardAction({ intent: "DELETE_MUSEO_GALERIA", table: TABLA, targetId: id });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    // Borrado lógico: la fila queda en la base y se puede recuperar.
    const { data, error } = await supabase.from(TABLA).update({ is_deleted: true }).eq("id", id).select("id").maybeSingle();
    if (error || !data) {
      console.error("[DB ERROR DELETE MUSEO]:", error);
      return { success: false, error: "No se pudo eliminar." };
    }

    await logAdminAction("SOFT_DELETE_MUSEO_GALERIA", TABLA, user.id, { email: user.email }, id);
    revalidarTabla(TABLA);
    return { success: true };
  } catch (e) {
    console.error("[DELETE MUSEO FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}

export async function reorderMuseo(ids: string[]): Promise<ActionResponse> {
  try {
    const guard = await guardAction({ intent: "REORDER_MUSEO_GALERIA", table: TABLA });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const validated = reorderMuseoSchema.safeParse(ids);
    if (!validated.success) return { success: false, error: "Orden inválido." };

    // Una sola llamada: o cambian todas las posiciones o ninguna.
    const items = validated.data.map((id, i) => ({ id, orden: i + 1 }));
    const { error } = await supabase.rpc("reorder_museo_galeria", { items });
    if (error) {
      console.error("[DB ERROR REORDER MUSEO]:", error);
      return { success: false, error: "No se pudo guardar el orden." };
    }

    await logAdminAction("REORDER_MUSEO_GALERIA", TABLA, user.id, { email: user.email, count: items.length });
    revalidarTabla(TABLA);
    return { success: true };
  } catch (e) {
    console.error("[REORDER MUSEO FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}
