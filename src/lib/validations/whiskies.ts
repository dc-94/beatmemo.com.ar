import { z } from "zod";
import { imagenUrlSchema } from "./imagen";

export const COLECCIONES = ["blended","blended_malts","irish","single_malt","bourbon"] as const;
export type Coleccion = (typeof COLECCIONES)[number];

// Etiquetas legibles. Fuente única para el drawer y la lista del admin.
export const COLECCION_LABEL: Record<Coleccion, string> = {
  blended: "Blended",
  blended_malts: "Blended Malts",
  irish: "Irish",
  single_malt: "Single Malt",
  bourbon: "Bourbon",
};

export const whiskySchema = z.object({
  marca: z.string().trim().min(1, "La marca es obligatoria").max(80),
  expresion: z.string().trim().max(80).default(""),
  coleccion: z.enum(COLECCIONES, { error: "Elegí una colección" }),
  logo_url: imagenUrlSchema.default(""),
  tiene_hh: z.boolean().default(false),
  orden: z.coerce.number().int().min(0).default(0),
  disponible: z.boolean().default(true),
});

export type WhiskyInput = z.infer<typeof whiskySchema>;