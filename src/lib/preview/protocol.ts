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
import type { ContenidoClave } from "@/lib/contenido-registro";
import { esImagenGuardable, esRutaInterna } from "@/lib/validations/imagen";
import { listaSchema } from "@/lib/validations/hh-lista";
import { MAX_FOTOS_ROOFTOP, enlaceSchema } from "@/lib/validations/rooftop";
import { SECCIONES_ROOFTOP_IDS } from "@/lib/rooftop-registro";

export const PREVIEW_CHANNEL = "bm-preview" as const;

/** Encabezados de página (imagen + textos + CTA). */
export const PAGE_HERO_CLAVES = ["pub", "museo", "agenda"] as const satisfies readonly ContenidoClave[];
export type PageHeroClave = (typeof PAGE_HERO_CLAVES)[number];

/** Bloques de contenido del home (textos + foto opcional). */
export const HOME_BLOCK_CLAVES = ["home_pub", "home_museo"] as const satisfies readonly ContenidoClave[];
export type HomeBlockClave = (typeof HOME_BLOCK_CLAVES)[number];

/** Secciones de /pub (textos + platos/fotos/whiskies publicados). */
export const PUB_SECCION_CLAVES = [
  "pub_espacio", "pub_cafe", "pub_ejecutivo", "pub_cocina", "pub_variedades",
  "pub_sello_1", "pub_sello_2", "pub_hh", "pub_barra", "pub_whisky",
] as const satisfies readonly ContenidoClave[];
export type PubSeccionClave = (typeof PUB_SECCION_CLAVES)[number];

export function isPubSeccionClave(v: string): v is PubSeccionClave {
  return (PUB_SECCION_CLAVES as readonly string[]).includes(v);
}

/** Todo lo que se edita con el mismo formulario de site_content (BloqueEditor). */
export const BLOQUE_CLAVES = [...PAGE_HERO_CLAVES, ...HOME_BLOCK_CLAVES, ...PUB_SECCION_CLAVES] as const;
export type BloqueClave = (typeof BLOQUE_CLAVES)[number];

export function isBloqueClave(v: string): v is BloqueClave {
  return (BLOQUE_CLAVES as readonly string[]).includes(v);
}

/** Bloques con espejo. Se suman a medida que avanzan las fases. */
export const PREVIEW_CLAVES = ["home_hero", ...BLOQUE_CLAVES, "rooftop"] as const;
export type PreviewClave = (typeof PREVIEW_CLAVES)[number];

export function isPreviewClave(v: string): v is PreviewClave {
  return (PREVIEW_CLAVES as readonly string[]).includes(v);
}

/**
 * Imágenes que el espejo acepta:
 *  - todo lo que se puede guardar (ver validations/imagen.ts)
 *  - blob:<mismo origin>/  → archivo local elegido y todavía SIN SUBIR (Fase 4)
 */
export function isSafePreviewImage(v: string, origin: string): boolean {
  return esImagenGuardable(v) || v.startsWith(`blob:${origin}/`);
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
  .refine((v) => v === "" || esRutaInterna(v) || v.startsWith("https://"));

function pageHeroDraftSchema(origin: string) {
  return z
    .object({
      imagen_url: z.string().trim().max(2048).refine((v) => isSafePreviewImage(v, origin)),
      imagen_bn: z.boolean(),
      alt_texto: texto(200),
      titulo: texto(120),
      subtitulo: texto(200),
      cuerpo: texto(2000),
      cta_mostrar: z.boolean(),
      cta_texto: texto(40),
      cta_link: ctaLink,
      lista: listaSchema, // chips del Happy hour: mismas reglas que al guardar
    })
    .partial()
    .strict();
}

export type PageHeroDraft = z.infer<ReturnType<typeof pageHeroDraftSchema>>;

/**
 * Rooftop: la sección abierta con TODO lo que se está editando (textos y lista).
 * Mientras se escribe, un campo puede estar a medias: si una foto o un link no
 * son válidos se vacían, en vez de descartar el mensaje entero.
 */
function rooftopDraftSchema(origin: string) {
  const img = z.string().max(2048).refine((v) => isSafePreviewImage(v, origin)).catch("");
  const fotos = z.array(img).max(MAX_FOTOS_ROOFTOP).transform((f) => f.filter(Boolean));
  const enlace = enlaceSchema.catch("");
  const medida = z.number().int().min(1).max(30000).catch(1);
  return z.object({
    seccion: z.enum(SECCIONES_ROOFTOP_IDS),
    textos: z
      .object({
        subtitulo: texto(200), titulo: texto(200), cuerpo: texto(2000),
        cta_label: texto(40), cta_url: enlace, imagen_url: img, imagenes: fotos,
        rooftop_banner_activo: z.boolean(), rooftop_banner_mensaje: texto(200), rooftop_banner_link: enlace,
      })
      .partial(),
    items: z
      .array(
        z
          .object({
            titulo_strong: texto(80), titulo_light: texto(80), descripcion: texto(2000), imagenes: fotos,
            texto: texto(200), detalle: texto(200),
            imagen_url: img, subtitulo: texto(200), ancho: medida, alto: medida,
            logo_url: img, nombre: texto(200).nullable(),
          })
          .partial()
          .extend({ id: z.string().max(64) })
      )
      .max(300),
  });
}

export type RooftopDraft = z.infer<ReturnType<typeof rooftopDraftSchema>>;

/** Borrador según la clave: el tipo del draft queda atado a su bloque. */
export type DraftFor<C extends PreviewClave> = C extends "home_hero" ? HeroDraft : C extends "rooftop" ? RooftopDraft : PageHeroDraft;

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
      type: z.literal("draft"),
      clave: z.literal("rooftop"),
      draft: rooftopDraftSchema(origin),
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
