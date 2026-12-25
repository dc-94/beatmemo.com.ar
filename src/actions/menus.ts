// src/actions/menus.ts
"use server";

import { revalidarTabla } from "@/lib/revalidar";
import { logAdminAction } from "@/lib/admin-logger";
import { z } from "zod";
import { guardAction, type ActionResponse } from "@/lib/guard";

// NOTA: el contrato ActionResponse vive en lib/guard.ts. Acá solo se
// exportan funciones async ("use server").

const STORAGE_MENUS = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/menus/`;

// El slug/tipo es la identidad de la carta y el nombre del archivo: inmutable-friendly.
const menuSchema = z.object({
  tipo: z.string().min(1, "Falta el identificador").regex(/^[a-z0-9-]+$/, "Identificador: solo minúsculas, números y guiones"),
  nombre: z.string().min(2, "El nombre es obligatorio"),
  // Solo archivos de nuestro Storage: el QR abre esta dirección en el celular de
  // los clientes, y no puede terminar apuntando a otro sitio.
  url_archivo: z.string().startsWith(STORAGE_MENUS, "Falta subir el PDF"),
  url_archivo_movil: z.string().startsWith(STORAGE_MENUS).or(z.literal("")).default(""),
  activo: z.boolean().default(true),
});

// reorderMenus recibe un array JSON directo del cliente (no FormData).
// Era la ÚNICA action con input sin validar: directiva anti-tampering aplicada.
const reorderSchema = z
  .array(
    z.object({
      id: z.string().uuid("ID de carta inválido"),
      orden: z.number().int().min(0).max(999),
    })
  )
  .min(1)
  .max(50); // techo sano: nadie tiene 50 cartas; corta payloads absurdos

// ============================================================================
// UPSERT CARTA
// ============================================================================
export async function upsertMenu(formData: FormData, id?: string): Promise<ActionResponse> {
  try {
    // 1. SESIÓN + RATE LIMIT + ROL
    const guard = await guardAction({
      intent: id ? "UPDATE_MENU" : "CREATE_MENU",
      table: "menus",
      targetId: id ?? null,
    });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    // 2. PARSEO SEGURO
    const rawData = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    rawData.activo = rawData.activo === "true" || rawData.activo === "on";

    // 3. VALIDACIÓN ZOD
    const validated = menuSchema.safeParse(rawData);
    if (!validated.success) {
      return {
        success: false,
        error: "Revisá los campos marcados.",
        fieldErrors: validated.error.flatten().fieldErrors,
      };
    }

    const { tipo, ...campos } = validated.data;

    // 4. INSERT O UPDATE
    let query;
    if (id) {
      // `tipo` no se toca: es la dirección de la carta (?tipo=...) y puede estar en
      // un QR impreso. `orden` tampoco: antes volvía a 0 en cada edición y la carta
      // saltaba al primer lugar.
      const { data: actual, error: errorActual } = await supabase
        .from("menus")
        .select("version, url_archivo")
        .eq("id", id)
        .single();
      if (errorActual) {
        console.error("[DB ERROR UPSERT MENU]:", errorActual);
        return { success: false, error: "No se encontró la carta. Recargá la página." };
      }
      // La versión cuenta PDFs, no guardados: solo sube si cambió el archivo.
      const cambioPdf = actual.url_archivo !== campos.url_archivo;
      query = supabase
        .from("menus")
        .update({ ...campos, version: (actual.version ?? 0) + (cambioPdf ? 1 : 0) })
        .eq("id", id)
        .select("id, nombre")
        .single();
    } else {
      // Una carta eliminada sigue ocupando su identificador (el borrado es lógico),
      // y no dejaba crear otra con el mismo nombre. Se lo liberamos.
      await supabase
        .from("menus")
        .update({ tipo: `${tipo}-eliminada-${Date.now()}` })
        .eq("tipo", tipo)
        .eq("is_deleted", true);

      // Carta nueva: al final. La primera es la que se abre al escanear el QR.
      const { data: ultima } = await supabase
        .from("menus")
        .select("orden")
        .eq("is_deleted", false)
        .order("orden", { ascending: false })
        .limit(1)
        .maybeSingle();
      query = supabase
        .from("menus")
        .insert({ ...campos, tipo, version: 1, orden: (ultima?.orden ?? -1) + 1 })
        .select("id, nombre")
        .single();
    }

    const { data: saved, error: dbError } = await query;
    if (dbError) {
      console.error("[DB ERROR UPSERT MENU]:", dbError);
      // El error más probable: tipo duplicado (UNIQUE). Lo traducimos.
      if (dbError.code === "23505") {
        return { success: false, error: "Ya existe una carta con ese identificador." };
      }
      return { success: false, error: "Error al guardar la carta." };
    }

    // 5. AUDITORÍA
    await logAdminAction(
      id ? "UPDATE_MENU" : "CREATE_MENU",
      "menus",
      user.id,
      { email: user.email, menu_nombre: saved?.nombre },
      saved?.id ?? null
    );

    // 6. REVALIDACIÓN
    revalidarTabla("menus");
    return { success: true };
  } catch (error) {
    console.error("[SERVER ACTION FATAL MENU]:", error);
    return { success: false, error: "Error inesperado de servidor." };
  }
}

// ============================================================================
// DELETE CARTA (soft delete — marca is_deleted, no borra la fila)
// ============================================================================
export async function deleteMenu(menuId: string): Promise<ActionResponse> {
  try {
    // 1. SESIÓN + RATE LIMIT + ROL
    const guard = await guardAction({
      intent: "DELETE_MENU",
      table: "menus",
      targetId: menuId,
    });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    // 2. SOFT DELETE
    const { error } = await supabase
      .from("menus")
      .update({ is_deleted: true })
      .eq("id", menuId);

    if (error) {
      console.error("[DB ERROR DELETE MENU]:", error);
      return { success: false, error: "Error al eliminar la carta." };
    }

    // 3. AUDITORÍA
    await logAdminAction(
      "SOFT_DELETE_MENU",
      "menus",
      user.id,
      { email: user.email },
      menuId
    );

    revalidarTabla("menus");
    return { success: true };
  } catch (error) {
    console.error("[SERVER ACTION FATAL MENU]:", error);
    return { success: false, error: "Error inesperado al eliminar." };
  }
}

// ============================================================================
// REORDENAR (persiste el nuevo orden de varias cartas de una)
// Recibe un array de { id, orden } — lo usa el botón "Guardar" tras las flechas ↑↓.
// ============================================================================
export async function reorderMenus(
  ordenados: { id: string; orden: number }[]
): Promise<ActionResponse> {
  try {
    // 1. SESIÓN + RATE LIMIT + ROL
    //    Antes esta action NO logueaba intentos no autorizados: era la única
    //    del archivo sin rastro en el trail. El guard lo corrige de fábrica.
    const guard = await guardAction({
      intent: "REORDER_MENUS",
      table: "menus",
    });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    // 2. VALIDACIÓN — el array viene del cliente como JSON crudo.
    const validated = reorderSchema.safeParse(ordenados);
    if (!validated.success) {
      console.warn("[REORDER] payload inválido de", user.id);
      return { success: false, error: "Datos de orden inválidos." };
    }

    // 3. Actualización por lote. Cada update es chico; con pocas cartas es trivial.
    for (const item of validated.data) {
      const { error } = await supabase
        .from("menus")
        .update({ orden: item.orden })
        .eq("id", item.id);
      if (error) {
        console.error("[DB ERROR REORDER MENU]:", error);
        return { success: false, error: "Error al guardar el orden." };
      }
    }

    // 4. AUDITORÍA
    await logAdminAction(
      "REORDER_MENUS",
      "menus",
      user.id,
      { email: user.email, count: validated.data.length }
    );

    revalidarTabla("menus");
    return { success: true };
  } catch (error) {
    console.error("[SERVER ACTION FATAL MENU]:", error);
    return { success: false, error: "Error inesperado al reordenar." };
  }
}