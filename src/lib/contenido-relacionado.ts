// src/lib/contenido-relacionado.ts
// Datos de la pestaña "contenido" de una sección (platos, fotos, etiquetas).
// Se lee en el SERVER y SOLO para la sección abierta, con el filtro dentro de
// la consulta (faceta, destacado_home, mostrar_home): nunca la tabla entera
// para filtrarla en el navegador.
// Usa el cliente con sesión (createClient): es lectura del admin, bajo RLS.
import { createClient } from "@/lib/supabase/server";
import { entrada, type ContenidoClave } from "@/lib/contenido-registro";

export interface PlatoAdmin {
  id: string;
  nombre: string;
  categoria: string | null;
  url_imagen: string | null;
  faceta: string | null;
  destacado_home: boolean;
  hero_destacado: boolean;
  disponible: boolean;
  orden: number;
  ingredientes: string[] | null;
  // El drawer necesita la fila completa (descripción, atributos…).
  [campo: string]: unknown;
}

export interface FotoAdmin {
  id: string;
  imagen_url: string;
  titulo: string | null;
  epigrafe: string | null;
  orden: number;
  visible: boolean;
  mostrar_home: boolean;
  es_museo: boolean;
}

export interface WhiskyAdmin {
  id: string;
  marca: string;
  expresion: string | null;
  coleccion: string;
  logo_url: string | null;
  tiene_hh: boolean;
  orden: number;
  disponible: boolean;
}

/** Una foto del recorrido histórico de /museo (tabla museo_galeria). */
export interface FotoRecorridoAdmin {
  id: string;
  imagen_url: string;
  titulo: string;
  epoca: string;
  descripcion: string;
  alt_texto: string;
  activo: boolean;
}

export type DatosRelacionado =
  | { clave: ContenidoClave; tipo: "platos" | "destacados"; items: PlatoAdmin[]; categorias: string[] }
  | { clave: ContenidoClave; tipo: "fotos"; fotos: FotoAdmin[] }
  | { clave: ContenidoClave; tipo: "whiskies"; whiskies: WhiskyAdmin[] }
  | { clave: ContenidoClave; tipo: "recorrido"; recorrido: FotoRecorridoAdmin[] }
  | { clave: ContenidoClave; tipo: "error" };

/** null = la sección no tiene contenido relacionado. */
export async function getRelacionado(clave: ContenidoClave): Promise<DatosRelacionado | null> {
  const rel = entrada(clave).relacionado;
  if (!rel) return null;

  try {
    const supabase = await createClient();

    if (rel.tipo === "platos" || rel.tipo === "destacados") {
      let q = supabase.from("pub").select("*").eq("is_deleted", false);
      q = rel.tipo === "platos" ? q.eq("faceta", rel.faceta) : q.eq("destacado_home", true);
      // Mismo orden que el sitio (Pub.tsx / pub-data): orden y desempate por id.
      const [items, chips] = await Promise.all([
        q.order("orden", { ascending: true }).order("id", { ascending: true }),
        supabase.from("pub_chips").select("nombre").order("nombre"),
      ]);
      if (items.error || chips.error) throw items.error ?? chips.error;
      return {
        clave,
        tipo: rel.tipo,
        items: (items.data ?? []) as PlatoAdmin[],
        categorias: (chips.data ?? []).map((c: { nombre: string }) => c.nombre),
      };
    }

    if (rel.tipo === "fotos") {
      let q = supabase
        .from("espacio_galeria")
        .select("id, imagen_url, titulo, epigrafe, orden, visible, mostrar_home, es_museo")
        .eq("is_deleted", false);
      if (rel.soloHome) q = q.eq("mostrar_home", true);
      const { data, error } = await q.order("orden", { ascending: true }).order("id", { ascending: true });
      if (error) throw error;
      return { clave, tipo: "fotos", fotos: (data ?? []) as FotoAdmin[] };
    }

    if (rel.tipo === "recorrido") {
      const { data, error } = await supabase
        .from("museo_galeria")
        .select("id, imagen_url, titulo, epoca, descripcion, alt_texto, activo")
        .eq("is_deleted", false)
        .order("orden", { ascending: true })
        .order("id", { ascending: true });
      if (error) throw error;
      return { clave, tipo: "recorrido", recorrido: (data ?? []) as FotoRecorridoAdmin[] };
    }

    const { data, error } = await supabase
      .from("whiskies")
      .select("id, marca, expresion, coleccion, logo_url, tiene_hh, orden, disponible")
      .eq("is_deleted", false)
      .order("coleccion", { ascending: true })
      .order("orden", { ascending: true });
    if (error) throw error;
    return { clave, tipo: "whiskies", whiskies: (data ?? []) as WhiskyAdmin[] };
  } catch (e) {
    console.error("[CONTENIDO_RELACIONADO]", clave, e);
    return { clave, tipo: "error" };
  }
}
