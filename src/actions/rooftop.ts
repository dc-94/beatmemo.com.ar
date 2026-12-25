// src/actions/rooftop.ts
"use server";
// Todas las escrituras del Rooftop. Son 4 listas con las mismas operaciones:
// una action por operación y la tabla como parámetro, validada contra la lista
// de tablas permitidas (nunca llega a la consulta un nombre inventado).
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { revalidarTabla } from "@/lib/revalidar";
import { logAdminAction } from "@/lib/admin-logger";
import { guardAction, type ActionResponse } from "@/lib/guard";
import { FILA_TEXTOS } from "@/lib/rooftop-admin";
import { ESQUEMAS_LISTA, ESQUEMAS_TEXTOS, ordenRooftopSchema } from "@/lib/validations/rooftop";
import type { TablaRooftop, TextosRooftop } from "@/lib/rooftop-registro";

const idSchema = z.uuid();

// Parámetros desconocidos: una action es una URL pública, puede llegar cualquier cosa.
const esTabla = (v: unknown): v is TablaRooftop => typeof v === "string" && Object.hasOwn(ESQUEMAS_LISTA, v);
const esTextos = (v: unknown): v is TextosRooftop => typeof v === "string" && Object.hasOwn(ESQUEMAS_TEXTOS, v);

const invalido: ActionResponse = { success: false, error: "Pedido inválido." };
const revisar = (error: z.ZodError): ActionResponse => ({
  success: false,
  error: "Revisá los campos marcados.",
  fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[]>,
});

/** Portada, encabezado de Servicios, encabezado de Descubrí, o aviso y link. */
export async function guardarTextosRooftop(clave: TextosRooftop, datos: unknown): Promise<ActionResponse> {
  try {
    if (!esTextos(clave)) return invalido;
    const fila = FILA_TEXTOS[clave];
    const guard = await guardAction({ intent: "UPDATE_ROOFTOP_TEXTOS", table: fila.tabla, targetId: String(fila.valor) });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const validado = ESQUEMAS_TEXTOS[clave].safeParse(datos);
    if (!validado.success) return revisar(validado.error);

    const esConfig = fila.tabla === "config_sitio";
    const cambios = esConfig
      ? // En config_sitio "sin valor" es null, no "".
        Object.fromEntries(Object.entries(validado.data).map(([k, v]) => [k, v === "" ? null : v]))
      : { ...validado.data, updated_at: new Date().toISOString() };

    const { data, error } = await supabase
      .from(fila.tabla)
      .update(cambios)
      .eq(fila.columna, fila.valor)
      .select(fila.columna)
      .maybeSingle();
    if (error || !data) {
      console.error("[DB ERROR ROOFTOP TEXTOS]:", error);
      return { success: false, error: "No se pudo guardar." };
    }

    await logAdminAction("UPDATE_ROOFTOP_TEXTOS", fila.tabla, user.id, { email: user.email, seccion: clave }, String(fila.valor));
    // El link del menú está en el layout: cambia en todas las páginas.
    if (esConfig) revalidatePath("/", "layout");
    else revalidarTabla("rooftop_secciones");
    return { success: true };
  } catch (e) {
    console.error("[ROOFTOP TEXTOS FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}

/** id null = elemento nuevo, va al final. */
export async function guardarItemRooftop(tabla: TablaRooftop, id: string | null, datos: unknown): Promise<ActionResponse> {
  try {
    if (!esTabla(tabla) || (id !== null && !idSchema.safeParse(id).success)) return invalido;
    const guard = await guardAction({ intent: "UPSERT_ROOFTOP", table: tabla, targetId: id });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const validado = ESQUEMAS_LISTA[tabla].safeParse(datos);
    if (!validado.success) return revisar(validado.error);

    let guardado;
    if (id) {
      guardado = await supabase.from(tabla).update(validado.data).eq("id", id).eq("is_deleted", false).select("id").single();
    } else {
      const ultimo = await supabase
        .from(tabla)
        .select("orden")
        .eq("is_deleted", false)
        .order("orden", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (ultimo.error) {
        console.error("[DB ERROR ROOFTOP]:", ultimo.error);
        return { success: false, error: "No se pudo guardar." };
      }
      guardado = await supabase
        .from(tabla)
        .insert({ ...validado.data, orden: (ultimo.data?.orden ?? 0) + 1 })
        .select("id")
        .single();
    }
    if (guardado.error || !guardado.data) {
      console.error("[DB ERROR ROOFTOP]:", guardado.error);
      return { success: false, error: "No se pudo guardar." };
    }

    await logAdminAction(id ? "UPDATE_ROOFTOP" : "CREATE_ROOFTOP", tabla, user.id, { email: user.email }, guardado.data.id);
    revalidarTabla(tabla);
    return { success: true };
  } catch (e) {
    console.error("[ROOFTOP FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}

export async function eliminarItemRooftop(tabla: TablaRooftop, id: string): Promise<ActionResponse> {
  try {
    if (!esTabla(tabla) || !idSchema.safeParse(id).success) return invalido;
    const guard = await guardAction({ intent: "DELETE_ROOFTOP", table: tabla, targetId: id });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    // Borrado lógico: la fila queda en la base y se puede recuperar.
    const { data, error } = await supabase.from(tabla).update({ is_deleted: true }).eq("id", id).select("id").maybeSingle();
    if (error || !data) {
      console.error("[DB ERROR DELETE ROOFTOP]:", error);
      return { success: false, error: "No se pudo eliminar." };
    }

    await logAdminAction("SOFT_DELETE_ROOFTOP", tabla, user.id, { email: user.email }, id);
    revalidarTabla(tabla);
    return { success: true };
  } catch (e) {
    console.error("[DELETE ROOFTOP FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}

export async function ordenarRooftop(tabla: TablaRooftop, ids: string[]): Promise<ActionResponse> {
  try {
    if (!esTabla(tabla)) return invalido;
    const guard = await guardAction({ intent: "REORDER_ROOFTOP", table: tabla });
    if (!guard.ok) return guard.response;
    const { supabase, user } = guard;

    const validado = ordenRooftopSchema.safeParse(ids);
    if (!validado.success) return { success: false, error: "Orden inválido." };

    // Una sola llamada: o cambian todas las posiciones o ninguna.
    const items = validado.data.map((id, i) => ({ id, orden: i + 1 }));
    const { error } = await supabase.rpc("reorder_rooftop", { tabla, items });
    if (error) {
      console.error("[DB ERROR REORDER ROOFTOP]:", error);
      return { success: false, error: "No se pudo guardar el orden." };
    }

    await logAdminAction("REORDER_ROOFTOP", tabla, user.id, { email: user.email, count: items.length });
    revalidarTabla(tabla);
    return { success: true };
  } catch (e) {
    console.error("[REORDER ROOFTOP FATAL]:", e);
    return { success: false, error: "Error inesperado." };
  }
}
