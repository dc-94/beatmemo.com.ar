// src/lib/preview/protocol.ts
// Contrato del canal editor ⇄ espejo (iframe de preview).
//
// Modelo de amenaza: el iframe y el editor viven en el MISMO origen (vault.).
// Aun así, cualquier ventana puede hacer postMessage a otra; por eso el espejo:
//   1) acepta solo mensajes de su window.parent y de su propio origin,
//   2) valida cada mensaje con Zod (forma + límites + URLs permitidas),
//   3) renderiza los textos vía React (escapado), nunca con innerHTML.
// Los borradores NUNCA tocan la base: viven en memoria hasta "Guardar".
import { z } from "zod";

export const PREVIEW_CHANNEL = "bm-preview" as const;

/** Encabezados de página (imagen + textos + CTA). */
export const PAGE_HERO_CLAVES = ["pub", "museo", "agenda"] as const;
export type PageHeroClave = (typeof PAGE_HERO_CLAVES)[number];

/** Bloques de contenido del home (textos + foto opcional). */
export const HOME_BLOCK_CLAVES = ["home_pub", "home_museo"] as const;
export type HomeBlockClave = (typeof HOME_BLOCK_CLAVES)[number];

/** Todo lo que se edita con el mismo formulario de site_content. */
export const BLOQUE_CLAVES = [...PAGE_HERO_CLAVES, ...HOME_BLOCK_CLAVES] as const;
export type BloqueClave = (typeof BLOQUE_CLAVES)[number];

export function isBloqueClave(v: string): v is BloqueClave {
  return (BLOQUE_CLAVES as readonly string[]).includes(v);
}

/** Bloques con espejo. Se suman a medida que avanzan las fases. */
export const PREVIEW_CLAVES = ["home_hero", ...BLOQUE_CLAVES] as const;
export type PreviewClave = (typeof PREVIEW_CLAVES)[number];

export function isPreviewClave(v: string): v is PreviewClave {
  return (PREVIEW_CLAVES as readonly string[]).includes(v);
}

/**
 * Imágenes que el espejo acepta:
 *  - ""                           → sin imagen (el View usa su fallback)
 *  - /ruta-interna                → placeholders propios (no "//host": eso es externo)
 *  - https://res.cloudinary.com/  → imágenes ya subidas
 *  - blob:<mismo origin>/         → archivo local elegido y todavía SIN SUBIR
 */
export function isSafePreviewImage(v: string, origin: string): boolean {
  if (v === "") return true;
  if (v.startsWith("/") && !v.startsWith("//")) return true;
  if (v.startsWith("https://res.cloudinary.com/")) return true;
  return v.startsWith(`blob:${origin}/`);
}

const texto = (max: number) => z.string().max(max);

function heroDraftSchema(origin: string) {
  const img = z.string().trim().max(2048).refine((v) => isSafePreviewImage(v, origin));
  return z
    .object({
      titulo: texto(120),
      subtitulo: texto(200),
      cuerpo: texto(2000),
      slides: z.array(z.object({ imagen: img, palabra: texto(30) })).max(4),
    })
    .partial()
    .strict(); // claves desconocidas = mensaje inválido
}

export type HeroDraft = z.infer<ReturnType<typeof heroDraftSchema>>;

// Mismas reglas que siteContentSchema: CTA interno (/x, nunca //host) o https://.
const ctaLink = z
  .string()
  .max(500)
  .refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || v.startsWith("https://"));

function pageHeroDraftSchema(origin: string) {
  return z
    .object({
      imagen_url: z.string().trim().max(2048).refine((v) => isSafePreviewImage(v, origin)),
      alt_texto: texto(200),
      titulo: texto(120),
      subtitulo: texto(200),
      cuerpo: texto(2000),
      cta_mostrar: z.boolean(),
      cta_texto: texto(40),
      cta_link: ctaLink,
    })
    .partial()
    .strict();
}

export type PageHeroDraft = z.infer<ReturnType<typeof pageHeroDraftSchema>>;

/** Borrador según la clave: el tipo del draft queda atado a su bloque. */
export type DraftFor<C extends PreviewClave> = C extends "home_hero" ? HeroDraft : PageHeroDraft;

/** Mensajes editor → espejo. El origin se fija al construir el schema. */
export function parentMessageSchema(origin: string) {
  return z.union([
    z.object({
      channel: z.literal(PREVIEW_CHANNEL),
      type: z.literal("draft"),
      clave: z.literal("home_hero"),
      draft: heroDraftSchema(origin),
    }),
    z.object({
      channel: z.literal(PREVIEW_CHANNEL),
      type: z.literal("draft"),
      clave: z.enum(BLOQUE_CLAVES),
      draft: pageHeroDraftSchema(origin),
    }),
    z.object({
      channel: z.literal(PREVIEW_CHANNEL),
      type: z.literal("reset"),
    }),
  ]);
}

export type ParentMessage = z.infer<ReturnType<typeof parentMessageSchema>>;

/** Mensajes espejo → editor. */
export type PreviewMessage = { channel: typeof PREVIEW_CHANNEL; type: "ready"; clave: PreviewClave };

export function isPreviewMessage(data: unknown): data is PreviewMessage {
  if (typeof data !== "object" || data === null) return false;
  const d = data as Record<string, unknown>;
  return d.channel === PREVIEW_CHANNEL && d.type === "ready" && typeof d.clave === "string" && isPreviewClave(d.clave);
}
