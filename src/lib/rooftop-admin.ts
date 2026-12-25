// src/lib/rooftop-admin.ts
// Lecturas del admin del Rooftop. Trae SOLO la sección abierta.
import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  seccionRooftop, valoresIniciales,
  type ItemRooftop, type SeccionRooftopId, type TablaRooftop, type TextosRooftop, type Valores,
} from "@/lib/rooftop-registro";

/** Dónde vive la fila de textos de cada sección. */
export const FILA_TEXTOS = {
  portada: { tabla: "rooftop_secciones", columna: "clave", valor: "hero" },
  servicios: { tabla: "rooftop_secciones", columna: "clave", valor: "servicios" },
  descubri: { tabla: "rooftop_secciones", columna: "clave", valor: "descubri" },
  aviso: { tabla: "config_sitio", columna: "id", valor: 1 },
} as const satisfies Record<TextosRooftop, { tabla: string; columna: string; valor: string | number }>;

const COLUMNAS_LISTA = {
  rooftop_tipos_evento: "id, activo, titulo_strong, titulo_light, descripcion, imagenes",
  rooftop_servicios: "id, activo, texto, detalle",
  rooftop_galeria: "id, activo, imagen_url, subtitulo, ancho, alto",
  rooftop_marcas: "id, activo, logo_url, nombre",
} as const satisfies Record<TablaRooftop, string>;

export interface DatosRooftop {
  textos: Valores | null;
  items: ItemRooftop[] | null;
}

/** null = no se pudo leer (la pantalla lo dice; nunca muestra una lista vacía falsa). */
export async function getDatosRooftop(id: SeccionRooftopId): Promise<DatosRooftop | null> {
  const { textos, lista } = seccionRooftop(id);
  try {
    const supabase = await createClient();

    const leerTextos = async () => {
      if (!textos) return null;
      const { tabla, columna, valor } = FILA_TEXTOS[textos.clave];
      const { data, error } = await supabase
        .from(tabla)
        .select(textos.campos.map((c) => c.nombre).join(", "))
        .eq(columna, valor)
        .single();
      if (error) throw error;
      return valoresIniciales(textos.campos, data as unknown as Record<string, unknown>);
    };

    const leerLista = async () => {
      if (!lista) return null;
      const { data, error } = await supabase
        .from(lista.tabla)
        .select(COLUMNAS_LISTA[lista.tabla])
        .eq("is_deleted", false)
        .order("orden", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as ItemRooftop[];
    };

    const [t, l] = await Promise.all([leerTextos(), leerLista()]);
    return { textos: t, items: l };
  } catch (e) {
    console.error(`[ROOFTOP ADMIN ${id}]`, e);
    return null;
  }
}
