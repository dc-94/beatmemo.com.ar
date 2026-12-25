// src/lib/rooftop-registro.ts
// Fuente ÚNICA del admin del Rooftop: qué secciones hay, qué campos tiene cada
// una y en qué tabla vive su lista. Los formularios se dibujan a partir de acá:
// un campo nuevo = una línea acá + su regla en validations/rooftop.ts.
import type { ESQUEMAS_LISTA, ESQUEMAS_TEXTOS } from "@/lib/validations/rooftop";

export type TextosRooftop = keyof typeof ESQUEMAS_TEXTOS;
export type TablaRooftop = keyof typeof ESQUEMAS_LISTA;

export type Valor = string | number | boolean | string[];
export type Valores = Record<string, Valor>;
export type ItemRooftop = Valores & { id: string; activo: boolean };

export interface Campo {
  nombre: string;
  etiqueta: string;
  tipo: "texto" | "parrafo" | "imagen" | "logo" | "fotos" | "casilla";
  max?: number;
  placeholder?: string;
  ayuda?: string;
}

export interface ListaRooftop {
  tabla: TablaRooftop;
  /** "Nueva foto", "Eliminar esta foto". */
  singular: string;
  plural: string;
  genero: "f" | "m";
  campos: readonly Campo[];
  ayuda?: string;
  /** Qué se ve en el sitio si no hay ninguno visible. */
  sinVisibles: string;
}

export interface SeccionRooftop {
  nombre: string;
  descripcion: string;
  textos?: { clave: TextosRooftop; campos: readonly Campo[] };
  lista?: ListaRooftop;
}

const VISIBLE: Campo = { nombre: "activo", etiqueta: "Visible en el sitio", tipo: "casilla" };

export const SECCIONES_ROOFTOP = {
  portada: {
    nombre: "Portada",
    descripcion: "Lo primero que se ve en /rooftop.",
    textos: {
      clave: "portada",
      campos: [
        { nombre: "subtitulo", etiqueta: "Línea superior", tipo: "texto", max: 80 },
        { nombre: "titulo", etiqueta: "Título", tipo: "texto", max: 120, placeholder: "Un nuevo espacio para tus eventos." },
        { nombre: "cuerpo", etiqueta: "Texto", tipo: "parrafo", max: 400 },
        { nombre: "cta_label", etiqueta: "Texto del botón", tipo: "texto", max: 40, placeholder: "Cotizá tu evento" },
        { nombre: "cta_url", etiqueta: "Adónde lleva el botón", tipo: "texto", max: 500, placeholder: "#cotizar", ayuda: "#cotizar abre el formulario de cotización." },
        { nombre: "imagenes", etiqueta: "Fotos de fondo", tipo: "fotos", ayuda: "Entre 3 y 6, apaisadas. Ideal: 1920 × 1080 px." },
      ],
    },
  },
  tipos: {
    nombre: "Tipos de evento",
    descripcion: "Casamientos, cumpleaños, corporativos… cada uno con sus fotos.",
    lista: {
      tabla: "rooftop_tipos_evento",
      sinVisibles: "Hasta que haya un tipo de evento visible, el sitio muestra los de ejemplo.",
      singular: "tipo de evento",
      plural: "tipos de evento",
      genero: "m",
      campos: [
        { nombre: "titulo_strong", etiqueta: "Título, parte en negrita *", tipo: "texto", max: 40, placeholder: "Casa" },
        { nombre: "titulo_light", etiqueta: "Título, parte fina", tipo: "texto", max: 40, placeholder: "mientos", ayuda: "Se escribe pegada a la anterior. Si es otra palabra, empezá con un espacio." },
        { nombre: "descripcion", etiqueta: "Descripción", tipo: "parrafo", max: 400 },
        { nombre: "imagenes", etiqueta: "Fotos", tipo: "fotos", ayuda: "Entre 3 y 6. Ideal: 1200 px de ancho." },
        VISIBLE,
      ],
    },
  },
  servicios: {
    nombre: "Servicios",
    descripcion: "Qué incluye el salón.",
    textos: {
      clave: "servicios",
      campos: [
        { nombre: "subtitulo", etiqueta: "Línea superior", tipo: "texto", max: 80 },
        { nombre: "titulo", etiqueta: "Título", tipo: "texto", max: 80 },
        { nombre: "imagen_url", etiqueta: "Foto", tipo: "imagen" },
      ],
    },
    lista: {
      tabla: "rooftop_servicios",
      sinVisibles: "Hasta que haya un servicio visible, el sitio muestra los de ejemplo.",
      singular: "servicio",
      plural: "servicios",
      genero: "m",
      campos: [
        { nombre: "texto", etiqueta: "Servicio *", tipo: "texto", max: 80, placeholder: "Barra + bartender" },
        { nombre: "detalle", etiqueta: "Aclaración (en gris)", tipo: "texto", max: 120, placeholder: "coctelería en cristalería" },
        VISIBLE,
      ],
    },
  },
  descubri: {
    nombre: "Descubrí",
    descripcion: "Galería de fotos del espacio, antes del cotizador.",
    textos: {
      clave: "descubri",
      campos: [
        { nombre: "subtitulo", etiqueta: "Línea superior", tipo: "texto", max: 80 },
        { nombre: "titulo", etiqueta: "Título", tipo: "texto", max: 80 },
      ],
    },
    lista: {
      tabla: "rooftop_galeria",
      sinVisibles: "La sección aparece en el sitio cuando haya una foto visible.",
      singular: "foto",
      plural: "fotos",
      genero: "f",
      ayuda: "La grilla se arma sola según la forma de cada foto: las apaisadas ocupan el doble de ancho y las verticales, el doble de alto.",
      campos: [
        { nombre: "imagen_url", etiqueta: "Foto *", tipo: "imagen" },
        { nombre: "subtitulo", etiqueta: "Texto sobre la foto", tipo: "texto", max: 80, placeholder: "La terraza de noche" },
        VISIBLE,
      ],
    },
  },
  marcas: {
    nombre: "Marcas",
    descripcion: "Logos de quienes ya hicieron su evento.",
    lista: {
      tabla: "rooftop_marcas",
      sinVisibles: "Los logos aparecen en el sitio cuando haya una marca visible.",
      singular: "marca",
      plural: "marcas",
      genero: "f",
      campos: [
        { nombre: "logo_url", etiqueta: "Logo *", tipo: "logo", ayuda: "PNG o WebP con fondo transparente, unos 400 px de ancho." },
        { nombre: "nombre", etiqueta: "Nombre *", tipo: "texto", max: 60 },
        VISIBLE,
      ],
    },
  },
  aviso: {
    nombre: "Aviso y link",
    descripcion: "La barra de aviso de /rooftop y el link del menú de Beatmemo.",
    textos: {
      clave: "aviso",
      campos: [
        { nombre: "rooftop_banner_activo", etiqueta: "Mostrar la barra de aviso en la página del Rooftop", tipo: "casilla" },
        { nombre: "rooftop_banner_mensaje", etiqueta: "Mensaje", tipo: "texto", max: 200, placeholder: "Reservá tu fecha para las fiestas" },
        { nombre: "rooftop_banner_link", etiqueta: "Link al tocar el aviso (opcional)", tipo: "texto", max: 500, placeholder: "#cotizar o https://…" },
        { nombre: "rooftop_url", etiqueta: "Adónde lleva “Rooftop” en el menú y el pie del sitio", tipo: "texto", max: 500, placeholder: "/rooftop", ayuda: "Si queda vacío, el link no se muestra." },
      ],
    },
  },
} as const satisfies Record<string, SeccionRooftop>;

export type SeccionRooftopId = keyof typeof SECCIONES_ROOFTOP;
export const SECCIONES_ROOFTOP_IDS = Object.keys(SECCIONES_ROOFTOP) as SeccionRooftopId[];

export function esSeccionRooftop(v: unknown): v is SeccionRooftopId {
  return typeof v === "string" && Object.hasOwn(SECCIONES_ROOFTOP, v);
}

/** Con el tipo general: así las pantallas no dependen de cada sección puntual. */
export const seccionRooftop = (id: SeccionRooftopId): SeccionRooftop => SECCIONES_ROOFTOP[id];

/** Forma de una foto en la grilla de Descubrí. La usan el admin y el sitio. */
export type FormaFoto = "apaisada" | "vertical" | "cuadrada";
export function formaFoto(ancho: number, alto: number): FormaFoto {
  if (ancho >= alto * 1.3) return "apaisada";
  if (alto >= ancho * 1.3) return "vertical";
  return "cuadrada";
}

/** Valor vacío de cada tipo de campo (elemento nuevo o columna en null). */
export function valorInicial(campo: Campo, guardado?: unknown): Valor {
  if (campo.tipo === "fotos") return Array.isArray(guardado) ? guardado.filter((u): u is string => typeof u === "string") : [];
  if (campo.tipo === "casilla") return typeof guardado === "boolean" ? guardado : campo.nombre === "activo";
  return typeof guardado === "string" ? guardado : "";
}

export function valoresIniciales(campos: readonly Campo[], fila?: Record<string, unknown> | null): Valores {
  return Object.fromEntries(campos.map((c) => [c.nombre, valorInicial(c, fila?.[c.nombre])]));
}
