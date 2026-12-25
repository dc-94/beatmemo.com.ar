// src/lib/museo-galeria.ts
// Lectura pública del recorrido de /museo (publicClient → la página se cachea).
import "server-only";
import { publicClient } from "@/lib/supabase/public";
import { registrarError } from "@/lib/system-log";

export interface FotoRecorrido {
  id: string;
  imagen_url: string;
  titulo: string;
  epoca: string;
  descripcion: string;
  alt_texto: string;
}

/** Solo fotos visibles y con imagen, en orden. Si la base falla: [] (la página muestra la línea de tiempo). */
export async function getRecorridoMuseo(): Promise<FotoRecorrido[]> {
  try {
    const { data, error } = await publicClient
      .from("museo_galeria")
      .select("id, imagen_url, titulo, epoca, descripcion, alt_texto")
      .eq("activo", true)
      .eq("is_deleted", false)
      .neq("imagen_url", "")
      .order("orden", { ascending: true })
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  } catch (e) {
    await registrarError({
      mensaje: "[Museo] No se pudieron leer las fotos del recorrido",
      clave: "museo:recorrido",
      detalle: e instanceof Error ? e.message : String(e),
      url: "/museo",
    });
    return [];
  }
}
