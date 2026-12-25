// src/lib/validations/museo-galeria.ts
import { z } from "zod";
import { imagenUrlSchema } from "./imagen";

// `orden` no está a propósito: editar una foto nunca cambia su lugar. El orden
// se cambia solo con las flechas (reorderMuseoSchema).
export const museoFotoSchema = z.object({
  // Opcional: se pueden dejar los textos listos antes de tener la foto.
  imagen_url: imagenUrlSchema.default(""),
  titulo: z.string().trim().min(1, "Poné un título").max(60, "Máximo 60 caracteres"),
  epoca: z.string().trim().max(40, "Máximo 40 caracteres").default(""),
  descripcion: z.string().trim().max(400, "Máximo 400 caracteres").default(""),
  alt_texto: z.string().trim().max(120, "Máximo 120 caracteres").default(""),
  activo: z.boolean().default(true),
});

/** Los ids en el orden nuevo. La posición la calcula el servidor. */
export const reorderMuseoSchema = z
  .array(z.uuid())
  .min(1)
  .max(200)
  .refine((ids) => new Set(ids).size === ids.length, { message: "Hay fotos repetidas" });
