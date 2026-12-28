// src/lib/construccion.ts
// Modo "en construcción": qué páginas quedan cerradas y adónde mandan.
//
// Siguen abiertas: el inicio (muestra EnConstruccion), /agenda, /rooftop,
// /terminos, /privacidad, la carta del QR y la audioguía. Una página cerrada se marca con UNA
// línea al principio de su componente: await exigirSitioAbierto();
//
// No va en proxy.ts a propósito: ahí habría que consultar la base en cada visita.
// Acá la respuesta queda en caché con la página, y el interruptor del panel la
// renueva en el momento.
import "server-only";
import { redirect } from "next/navigation";
import { getSiteConfig } from "@/lib/site-config";

/** Rutas públicas que quedan cerradas. El sitemap las saca mientras dure. */
export const RUTAS_CERRADAS: readonly string[] = [
  "/menu",
  "/pub",
  "/museo",
  "/museo/visitas-guiadas",
  "/nosotros",
];

/**
 * Si el sitio está en construcción, manda a `destino`. La redirección es temporal
 * (307): Google conserva la dirección original y no la borra del buscador.
 */
export async function exigirSitioAbierto(destino: string = "/"): Promise<void> {
  const { en_construccion } = await getSiteConfig();
  if (en_construccion) redirect(destino);
}
