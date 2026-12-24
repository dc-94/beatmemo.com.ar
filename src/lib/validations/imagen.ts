// src/lib/validations/imagen.ts
// Qué URL de imagen se puede GUARDAR en la base. Una sola regla para el
// servidor (Zod) y para el espejo del editor (protocol.ts).
//
// Solo dos orígenes: rutas internas ("/images/x.jpg") o NUESTRA cuenta de
// Cloudinary. Así nadie (ni por error ni a propósito) deja en el sitio una
// imagen de un servidor ajeno que puede cambiar, rastrear visitas o caerse.
import { z } from "zod";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";

/** "/x" sí; "//host" y "/\host" no: el navegador los trata como otro dominio. */
export function esRutaInterna(v: string): boolean {
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\");
}

export function esImagenGuardable(v: string): boolean {
  if (v === "") return true;
  if (esRutaInterna(v)) return true;
  return CLOUD !== "" && v.startsWith(`https://res.cloudinary.com/${CLOUD}/`);
}

/**
 * En el NAVEGADOR también se acepta "blob:": es la imagen elegida que todavía
 * no se subió (se sube recién al guardar/publicar, ver useImagenesLocales).
 * En el SERVIDOR nunca: si un blob: llegara a una action, se rechaza.
 * Se evalúa en cada validación, no al cargar el módulo.
 */
const esBorradorLocal = (v: string) => typeof window !== "undefined" && v.startsWith("blob:");

export const imagenUrlSchema = z
  .string()
  .trim()
  .max(2048, "URL de imagen demasiado larga")
  .refine((v) => esImagenGuardable(v) || esBorradorLocal(v), {
    message: "La imagen tiene que estar subida desde el panel",
  });

export const imagenObligatoriaSchema = imagenUrlSchema.refine((v) => v !== "", {
  message: "La imagen es obligatoria",
});
