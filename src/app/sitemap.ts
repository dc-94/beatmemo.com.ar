// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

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
];

export default function sitemap(): MetadataRoute.Sitemap {
  return RUTAS.map((ruta) => ({ url: `${SITE_URL}${ruta}` }));
}
