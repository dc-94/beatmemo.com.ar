// src/lib/rooftop-publico.ts
// Lectura pública de /rooftop (publicClient → la página se cachea). Solo lo
// visible, en orden. Si una lectura falla, esa parte cae al contenido de
// respaldo y el error queda registrado: la página nunca se rompe.
import "server-only";
import { publicClient } from "@/lib/supabase/public";
import { registrarError } from "@/lib/system-log";
import {
  CONTENIDO_VACIO, completarRooftop,
  type ContenidoRooftop, type FotoRooftop, type MarcaRooftop, type PortadaRooftop, type ServicioRooftop, type TipoEventoRooftop,
} from "@/lib/rooftop-vista";
import type { TablaRooftop } from "@/lib/rooftop-registro";

async function leer<T>(que: string, consulta: () => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  try {
    const { data, error } = await consulta();
    if (error) throw new Error(error.message);
    return (data ?? []) as T[];
  } catch (e) {
    await registrarError({
      mensaje: `[Rooftop] No se pudo leer ${que}`,
      clave: `rooftop:${que}`,
      detalle: e instanceof Error ? e.message : String(e),
      url: "/rooftop",
    });
    return [];
  }
}

const lista = <T>(tabla: TablaRooftop, columnas: string) =>
  leer<T>(tabla, () =>
    publicClient
      .from(tabla)
      .select(columnas)
      .eq("activo", true)
      .eq("is_deleted", false)
      .order("orden", { ascending: true })
      .order("created_at", { ascending: true })
  );

type FilaSeccion = PortadaRooftop & { clave: string; imagen_url: string };

export async function getRooftop(): Promise<ContenidoRooftop> {
  const [secciones, tipos, servicios, fotos, marcas] = await Promise.all([
    leer<FilaSeccion>("rooftop_secciones", () =>
      publicClient
        .from("rooftop_secciones")
        .select("clave, titulo, subtitulo, cuerpo, cta_label, cta_url, imagen_url, imagenes")
        .in("clave", ["hero", "servicios", "descubri"])
    ),
    lista<TipoEventoRooftop>("rooftop_tipos_evento", "id, titulo_strong, titulo_light, descripcion, imagenes"),
    lista<ServicioRooftop>("rooftop_servicios", "id, texto, detalle"),
    lista<FotoRooftop>("rooftop_galeria", "id, imagen_url, subtitulo, ancho, alto"),
    lista<MarcaRooftop>("rooftop_marcas", "id, logo_url, nombre"),
  ]);

  const fila = (clave: string) => secciones.find((s) => s.clave === clave);
  return completarRooftop({
    portada: fila("hero") ?? CONTENIDO_VACIO.portada,
    tipos,
    servicios: { ...(fila("servicios") ?? CONTENIDO_VACIO.servicios), items: servicios },
    descubri: { ...(fila("descubri") ?? CONTENIDO_VACIO.descubri), fotos },
    marcas,
  });
}
