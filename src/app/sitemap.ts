// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { RUTAS_CERRADAS } from "@/lib/construccion";
import { getSiteConfig } from "@/lib/site-config";

// Igual que las páginas: el panel lo renueva al instante, y esto cubre el resto.
export const revalidate = 600;

// Solo direcciones: Google ignora priority y changefreq, y usa lastModified solo
// si es real. Antes decía "todo cambió hoy" en cada publicación, que no lo era.
const RUTAS = [
  "",
  "/agenda",
  "/menu",
  "/pub",
  "/museo",
  "/museo/visitas-guiadas",
  "/rooftop",
  "/nosotros",
  "/terminos",
  "/privacidad",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { en_construccion } = await getSiteConfig();
  // No se le ofrecen a Google direcciones que hoy redirigen al inicio.
  const abiertas = en_construccion ? RUTAS.filter((ruta) => !RUTAS_CERRADAS.includes(ruta)) : RUTAS;
  return abiertas.map((ruta) => ({ url: `${SITE_URL}${ruta}` }));
}
