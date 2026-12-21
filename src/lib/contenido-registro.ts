// src/lib/contenido-registro.ts
// Fuente ÚNICA de las claves de site_content.
//
// Antes la misma lista vivía en 4 lugares (z.enum del schema, .in() de la
// página de contenido, RUTA_POR_CLAVE de las actions y GRUPOS del cliente) y
// cada clave nueva exigía tocar los 4. Ahora: agregar una sección = una línea
// acá (+ su fila en la DB). Todo lo demás se deriva.
//
// Módulo plano (sin "use server" ni imports de servidor): lo usan tanto
// Server Actions como componentes cliente.

export type GrupoContenido = "Home" | "Pub" | "Museo" | "Agenda";

interface EntradaContenido {
  /** Grupo en /contenido. null = se edita en otra pantalla y no se lista ahí. */
  grupo: GrupoContenido | null;
  nombre: string;
  /** Pista para el cliente: dónde ve esto en el sitio. */
  donde: string;
  /** Ruta pública (con #ancla opcional). Sin el ancla, es la que se revalida. */
  ruta: `/${string}`;
}

export const CONTENIDO = {
  // ── Home ──
  home_hero: { grupo: "Home", nombre: "Portada (hero)", donde: "El título grande al entrar al sitio", ruta: "/" },
  home_pub: { grupo: "Home", nombre: "Bloque Pub", donde: "Sección crema con la foto y el texto del pub", ruta: "/#pub" },
  home_museo: { grupo: "Home", nombre: "Bloque Museo", donde: "Sección oscura del museo", ruta: "/#museo" },

  // ── Pub ──
  pub: { grupo: "Pub", nombre: "Encabezado de la página", donde: "La foto grande al entrar a /pub", ruta: "/pub" },
  pub_espacio: { grupo: "Pub", nombre: "Nuestro espacio", donde: "Galería de fotos del local", ruta: "/pub#espacio" },
  pub_cafe: { grupo: "Pub", nombre: "Café", donde: "Sección de café y desayunos", ruta: "/pub#cafe" },
  pub_ejecutivo: { grupo: "Pub", nombre: "Mediodía", donde: "Menú ejecutivo (banda oscura)", ruta: "/pub#ejecutivo" },
  pub_cocina: { grupo: "Pub", nombre: "La cocina", donde: "Mosaico de platos principales", ruta: "/pub#cocina" },
  pub_variedades: { grupo: "Pub", nombre: "Variedades (wraps)", donde: "Título de la fila de wraps", ruta: "/pub#cocina" },
  pub_sello_1: { grupo: "Pub", nombre: "Sello 1", donde: "Franja de sellos bajo la cocina", ruta: "/pub#cocina" },
  pub_sello_2: { grupo: "Pub", nombre: "Sello 2", donde: "Franja de sellos bajo la cocina", ruta: "/pub#cocina" },
  pub_barra: { grupo: "Pub", nombre: "Barra de autor", donde: "Sección de cócteles", ruta: "/pub#barra" },
  pub_whisky: { grupo: "Pub", nombre: "Colección de whisky", donde: "Carrusel de logos de whisky", ruta: "/pub#whisky" },
  // Happy hour se edita en Gastronomía (HappyHourEditor), no en /contenido.
  pub_hh: { grupo: null, nombre: "Happy hour", donde: "Se edita en Gastronomía", ruta: "/pub" },

  // ── Museo / Agenda ──
  museo: { grupo: "Museo", nombre: "Encabezado de la página", donde: "La portada de /museo", ruta: "/museo" },
  agenda: { grupo: "Agenda", nombre: "Encabezado de la página", donde: "El título de la cartelera", ruta: "/agenda" },
} as const satisfies Record<string, EntradaContenido>;

export type ContenidoClave = keyof typeof CONTENIDO;

/** Tupla no vacía: es lo que pide z.enum(). */
export const CONTENIDO_CLAVES = Object.keys(CONTENIDO) as [ContenidoClave, ...ContenidoClave[]];

/** Claves que se listan (y se traen de la DB) en /contenido. */
export const CLAVES_EN_CONTENIDO = CONTENIDO_CLAVES.filter((c) => CONTENIDO[c].grupo !== null);

/** Orden de los grupos en /contenido. */
export const GRUPOS_CONTENIDO: readonly GrupoContenido[] = ["Home", "Pub", "Museo", "Agenda"];

/**
 * Guard para valores que llegan de afuera (FormData, args de una action).
 * Object.hasOwn y no `in`: "__proto__" o "toString" no deben pasar.
 */
export function isContenidoClave(v: unknown): v is ContenidoClave {
  return typeof v === "string" && Object.hasOwn(CONTENIDO, v);
}

/** Ruta a revalidar tras editar la clave ("/pub#cafe" → "/pub"). */
export function rutaRevalidar(clave: ContenidoClave): string {
  return CONTENIDO[clave].ruta.split("#")[0] || "/";
}
