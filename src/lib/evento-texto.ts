// src/lib/evento-texto.ts
// Cómo se nombra un evento y qué se dice de la entrada. Una sola versión para el
// inicio, la agenda, /nosotros y el aviso de "en construcción".
import type { PublicEvent } from "@/lib/shows-data";
import { hoyAR } from "@/utils/date";

/** ¿Tiene nombre propio? Los culturales pueden cargarse solo con el ciclo. */
export function tieneTitulo(ev: Pick<PublicEvent, "titulo">): boolean {
  return Boolean(ev.titulo?.trim());
}

/** Título propio o, si no tiene, el nombre del ciclo ("Mesa de inglés"). */
export function nombreEvento(ev: Pick<PublicEvent, "titulo" | "ciclos">): string {
  return ev.titulo?.trim() || ev.ciclos?.nombre || "Evento";
}

/**
 * "Entrada libre" solo si está marcado como gratuito. Un show pago sin precio
 * cargado antes salía como gratis, y lo que se publica obliga al local (Ley 24.240, art. 7).
 */
export function textoEntrada(ev: Pick<PublicEvent, "es_gratuito" | "precio">): string {
  if (ev.es_gratuito) return "Entrada libre";
  if (!ev.precio) return "Consultá el valor";
  return `$${ev.precio.toLocaleString("es-AR")}`;
}

export const esHoy = (fecha: string): boolean => fecha === hoyAR();
