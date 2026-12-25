// src/lib/validations/rooftop.ts
// Reglas del Rooftop. Las usan el formulario (avisa al instante) y las actions
// (vuelven a validar todo: lo que llega del navegador nunca es confiable).
// `orden` no está a propósito: editar nunca cambia el lugar, solo las flechas.
import { z } from "zod";
import { esRutaInterna, imagenObligatoriaSchema, imagenUrlSchema } from "./imagen";

export const MIN_FOTOS_ROOFTOP = 3;
export const MAX_FOTOS_ROOFTOP = 6;

const texto = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`);

/** "/pagina", "#cotizar" o "https://…". Nunca "javascript:" ni "//otro-sitio". */
export const enlaceSchema = texto(500).refine(
  (v) => v === "" || esRutaInterna(v) || /^#[\w-]+$/.test(v) || (v.startsWith("https://") && URL.canParse(v)),
  { message: "El link tiene que empezar con /, # o https://" }
);

const fotosSchema = z
  .array(imagenObligatoriaSchema)
  .max(MAX_FOTOS_ROOFTOP, `Máximo ${MAX_FOTOS_ROOFTOP} fotos`);
const faltanFotos = `Subí al menos ${MIN_FOTOS_ROOFTOP} fotos`;

// ── Textos de cada sección (una sola fila, se edita y se publica) ──
const portada = z
  .object({
    subtitulo: texto(80),
    titulo: texto(120).min(1, "Poné un título"),
    cuerpo: texto(400),
    cta_label: texto(40),
    cta_url: enlaceSchema,
    imagenes: fotosSchema,
  })
  .superRefine((d, ctx) => {
    // 0 vale: se pueden publicar los textos antes de tener las fotos.
    if (d.imagenes.length > 0 && d.imagenes.length < MIN_FOTOS_ROOFTOP) {
      ctx.addIssue({ code: "custom", path: ["imagenes"], message: faltanFotos });
    }
    // Un botón sin texto o sin destino es un error a la vista del visitante.
    if (d.cta_label && !d.cta_url) ctx.addIssue({ code: "custom", path: ["cta_url"], message: "Poné adónde lleva el botón" });
    if (d.cta_url && !d.cta_label) ctx.addIssue({ code: "custom", path: ["cta_label"], message: "Poné el texto del botón" });
  });

const servicios = z.object({ subtitulo: texto(80), titulo: texto(80).min(1, "Poné un título"), imagen_url: imagenUrlSchema });
const descubri = z.object({ subtitulo: texto(80), titulo: texto(80).min(1, "Poné un título") });

const aviso = z
  .object({
    rooftop_url: enlaceSchema.refine((v) => !v.startsWith("#"), { message: "Tiene que ser una página: /rooftop o https://" }),
    rooftop_banner_activo: z.boolean(),
    rooftop_banner_mensaje: texto(200),
    rooftop_banner_link: enlaceSchema,
  })
  .superRefine((d, ctx) => {
    if (d.rooftop_banner_activo && !d.rooftop_banner_mensaje) {
      ctx.addIssue({ code: "custom", path: ["rooftop_banner_mensaje"], message: "Poné el mensaje del aviso" });
    }
  });

export const ESQUEMAS_TEXTOS = { portada, servicios, descubri, aviso } as const;

// ── Elementos de cada lista (se agregan, ocultan, ordenan y eliminan) ──
const tipoEvento = z
  .object({
    // Se muestran pegados: "Casa" + "mientos". El espacio entre palabras importa.
    titulo_strong: z.string().max(40, "Máximo 40 caracteres").refine((v) => v.trim() !== "", { message: "Poné un título" }),
    titulo_light: z.string().max(40, "Máximo 40 caracteres"),
    descripcion: texto(400),
    imagenes: fotosSchema,
    activo: z.boolean(),
  })
  .superRefine((d, ctx) => {
    // Oculto se puede guardar a medio cargar; visible, no.
    if (d.activo && d.imagenes.length < MIN_FOTOS_ROOFTOP) {
      ctx.addIssue({ code: "custom", path: ["imagenes"], message: `${faltanFotos}, o guardalo oculto` });
    }
  })
  .transform((d) => {
    // El espacio puede venir en cualquiera de las dos partes: queda siempre en la segunda.
    const separadas = /\s$/.test(d.titulo_strong) || /^\s/.test(d.titulo_light);
    const fina = d.titulo_light.trim();
    return { ...d, titulo_strong: d.titulo_strong.trim(), titulo_light: fina && separadas ? ` ${fina}` : fina };
  });

const servicio = z.object({ texto: texto(80).min(1, "Poné el servicio"), detalle: texto(120), activo: z.boolean() });

const medida = z.number().int().min(1).max(30000);
const fotoDescubri = z.object({
  imagen_url: imagenObligatoriaSchema,
  subtitulo: texto(80),
  // Las mide el navegador al elegir la foto: con eso se arma la grilla sola.
  ancho: medida,
  alto: medida,
  activo: z.boolean(),
});

const marca = z.object({ logo_url: imagenObligatoriaSchema, nombre: texto(60).min(1, "Poné el nombre de la marca"), activo: z.boolean() });

export const ESQUEMAS_LISTA = {
  rooftop_tipos_evento: tipoEvento,
  rooftop_servicios: servicio,
  rooftop_galeria: fotoDescubri,
  rooftop_marcas: marca,
} as const;

/** Los ids en el orden nuevo. La posición la calcula el servidor. */
export const ordenRooftopSchema = z
  .array(z.uuid())
  .min(1)
  .max(200)
  .refine((ids) => new Set(ids).size === ids.length, { message: "Hay elementos repetidos" });
