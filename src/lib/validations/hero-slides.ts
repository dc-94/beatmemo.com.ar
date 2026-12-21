// src/lib/validations/hero-slides.ts
import { z } from "zod";
import { imagenUrlSchema } from "./imagen";

// Un slide = imagen + palabra, indivisibles. Ese pareo es lo que garantiza
// "misma cantidad de imágenes que de palabras": no existen por separado.
const slideSchema = z.object({
  imagen: imagenUrlSchema.refine((v) => v !== "", { message: "Cada slide necesita su imagen" }),
  palabra: z
    .string()
    .trim()
    .min(1, "La palabra no puede estar vacía")
    .max(30, "Máximo 30 caracteres"),
});

export const heroSlidesSchema = z
  .array(slideSchema)
  .min(1, "Tiene que haber al menos 1 slide")
  .max(4, "Máximo 4 slides");

export type HeroSlide = z.infer<typeof slideSchema>;
export type HeroSlides = z.infer<typeof heroSlidesSchema>;