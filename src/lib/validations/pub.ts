// src/lib/validations/pub.ts
import { z } from "zod";
import { imagenObligatoriaSchema } from "./imagen";

// Secciones de /pub donde puede aparecer un ítem. Coinciden con el CHECK de la DB.
export const FACETAS = ["cafe", "ejecutivo", "cocina", "variedad", "barra_autor"] as const;
export type Faceta = (typeof FACETAS)[number];

// Fuente única de etiquetas (drawer, listas del admin).
export const FACETA_LABEL: Record<Faceta, string> = {
  cafe: "Café y meriendas",
  ejecutivo: "Menú ejecutivo",
  cocina: "La cocina",
  variedad: "3 platos",
  barra_autor: "Barra de autor (cóctel)",
};

export const pubItemSchema = z.object({
  nombre: z.string().min(2, { message: "El nombre es obligatorio" }),

  categoria: z.string().min(1, { message: "Selecciona una categoría" }),

  descripcion: z.string().optional(),

  url_imagen: imagenObligatoriaSchema,

  // Atributos booleanos (multi-selección). Default false para que nunca lleguen undefined.
  es_vegetariano: z.boolean().default(false),
  es_vegano: z.boolean().default(false),
  es_sin_tacc: z.boolean().default(false),
  es_nuevo: z.boolean().default(false),
  es_recomendado: z.boolean().default(false),
  
  // Control de visibilidad y orden
  destacado_home: z.boolean().default(false),
  hero_destacado: z.boolean().default(false),  
  disponible: z.boolean().default(true),
  orden: z.coerce.number().int().default(0),
  faceta: z
    .enum([...FACETAS, ""])
    .optional()
    .default(""),

    ingredientes: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .transform((val) => {
        if (!val) return [];
        const arr = Array.isArray(val) ? val : val.split(",");
        return arr.map((t) => t.trim()).filter((t) => t.length > 0);
      }),
});

export type PubItemInput = z.infer<typeof pubItemSchema>;