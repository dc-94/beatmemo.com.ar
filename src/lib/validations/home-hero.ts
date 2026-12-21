// src/lib/validations/home-hero.ts
// El hero del home se guarda de una sola vez (textos + slides): una sola
// escritura atómica en vez de dos botones "Guardar" que podían desincronizarse.
import { z } from "zod";
import { heroSlidesSchema } from "./hero-slides";

export const homeHeroSchema = z
  .object({
    titulo: z.string().trim().max(120, "Máximo 120 caracteres"),
    subtitulo: z.string().trim().max(200, "Máximo 200 caracteres"),
    cuerpo: z.string().trim().max(2000, "Máximo 2000 caracteres"),
    slides: heroSlidesSchema,
  })
  .strict();

export type HomeHeroInput = z.infer<typeof homeHeroSchema>;
