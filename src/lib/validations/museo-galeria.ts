import { z } from "zod";

export const museoFotoSchema = z.object({
  imagen_url:  z.string().trim().default(""),               // opcional hasta cargar la foto
  titulo:      z.string().trim().max(60).default(""),
  epoca:       z.string().trim().max(40).default(""),
  descripcion: z.string().trim().max(400).default(""),
  alt_texto:   z.string().trim().max(120).default(""),
  orden:       z.coerce.number().int().min(0).default(0),
  activo:      z.boolean().default(true),
});

export const reorderMuseoSchema = z
  .array(z.object({ id: z.string().uuid(), orden: z.number().int().min(0).max(999) }))
  .min(1)
  .max(200);

export type MuseoFotoInput = z.infer<typeof museoFotoSchema>;