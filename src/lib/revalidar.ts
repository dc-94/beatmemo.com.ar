// src/lib/revalidar.ts
// Fuente ÚNICA de "qué páginas muestran cada tabla".
//
// Antes cada action copiaba su lista de revalidatePath a mano y se
// desincronizaban: borrar un show no actualizaba el home, y /nosotros no se
// actualizaba nunca. Tabla nueva o página nueva que la muestre = una línea acá.
//
// CONVENCIÓN DE LISTAS DEL ADMIN: la action llama a revalidarTabla() y nada más.
// Next re-renderiza la pantalla abierta y la manda en la MISMA respuesta de la
// action. No hace falta router.refresh() (sería un segundo pedido) ni devolver
// la fila para insertarla a mano (duplicaría filtro y orden en el cliente).
// Excepción: si la lista vive en estado del cliente (CiclosManager), se devuelve
// el id nuevo y se actualiza ese estado.
//
// Van las rutas de src/app, no las del subdominio: "/admin/shows", no "/shows".
import "server-only";
import { revalidatePath } from "next/cache";

const RUTAS_POR_TABLA = {
  eventos: ["/", "/agenda", "/nosotros", "/admin/shows"],
  // El nombre del ciclo se ve en las tarjetas de eventos: mismas páginas.
  ciclos: ["/", "/agenda", "/nosotros", "/admin/shows"],
  promociones: ["/", "/admin/promociones"],
  pub: ["/", "/pub", "/admin/contenido"],
  // El bloque Museo del home usa las fotos marcadas.
  espacio_galeria: ["/", "/pub", "/admin/contenido"],
  whiskies: ["/pub", "/admin/contenido"],
  museo_galeria: ["/museo", "/admin/contenido"],
  rooftop_secciones: ["/rooftop", "/admin/rooftop"],
  rooftop_tipos_evento: ["/rooftop", "/admin/rooftop"],
  rooftop_servicios: ["/rooftop", "/admin/rooftop"],
  rooftop_galeria: ["/rooftop", "/admin/rooftop"],
  rooftop_marcas: ["/rooftop", "/admin/rooftop"],
  menus: ["/menu", "/qr", "/admin/menus"],
  audioguia_tracks: ["/audioguia", "/admin/audioguia"],
} as const satisfies Record<string, readonly `/${string}`[]>;

export type TablaRevalidable = keyof typeof RUTAS_POR_TABLA;

/** Llamar después de guardar o borrar en `tabla`, solo si salió bien. */
export function revalidarTabla(tabla: TablaRevalidable): void {
  for (const ruta of RUTAS_POR_TABLA[tabla]) revalidatePath(ruta);
}
