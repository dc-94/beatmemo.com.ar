// src/lib/validations/construccion.ts
import { z } from "zod";

/** Lo que hay que escribir para prender o apagar el modo en construcción. */
export const PALABRA_CONSTRUCCION = "EN CONSTRUCCION";

/** Compara lo tipeado sin exigir mayúsculas, tildes ni espacios exactos. */
export function normalizarPalabra(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// La palabra se vuelve a revisar en el servidor: el cartel del panel solo no
// alcanza, porque a una action se la puede llamar sin pasar por la pantalla.
export const modoConstruccionSchema = z.object({
  activo: z.boolean(),
  palabra: z
    .string()
    .max(60)
    .refine((p) => normalizarPalabra(p) === normalizarPalabra(PALABRA_CONSTRUCCION), {
      message: `Escribí ${PALABRA_CONSTRUCCION} para confirmar.`,
    }),
});
