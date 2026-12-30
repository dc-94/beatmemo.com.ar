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

export type GrupoContenido = "Home" | "Pub" | "Museo" | "Agenda" | "Nosotros";

import type { Faceta } from "@/lib/validations/pub";

/** Campos de site_content que un bloque puede mostrar en el sitio. */
export type Campo = "imagen" | "subtitulo" | "titulo" | "cuerpo" | "lista" | "cta";

/**
 * Lo que la sección muestra además de sus textos y vive en OTRA tabla
 * (platos, fotos, etiquetas). Se edita en la pestaña "contenido" del editor.
 */
export type Relacionado =
  | { tipo: "platos"; faceta: Faceta; nombre: string }
  | { tipo: "destacados"; nombre: string }
  | { tipo: "fotos"; soloHome: boolean; nombre: string }
  | { tipo: "whiskies"; nombre: string }
  | { tipo: "recorrido"; nombre: string };

/** El home muestra como máximo esta cantidad de platos destacados (Pub.tsx: .limit(7)). */
export const MAX_DESTACADOS_HOME = 7;

/**
 * /museo muestra la galería del recorrido recién con esta cantidad de fotos
 * visibles y con imagen. Antes sigue la línea de tiempo: con menos no hay
 * recorrido que deslizar, y una foto de prueba no cambia el sitio.
 */
export const MIN_FOTOS_RECORRIDO = 4;

interface EntradaContenido {
  /** Grupo (pestaña) en /contenido. null = se edita en otra pantalla. */
  grupo: GrupoContenido | null;
  nombre: string;
  /** Pista para el cliente: dónde ve esto en el sitio. */
  donde: string;
  /** Ruta pública (con #ancla opcional). Sin el ancla, es la que se revalida. */
  ruta: `/${string}`;
  /** "hero": editor propio (slides). "bloque": BloqueEditor genérico. */
  editor: "hero" | "bloque";
  /**
   * Campos que el sitio REALMENTE renderiza, en el orden en que aparecen
   * (verificado en cada componente público). Editar algo que nunca se ve es
   * justo lo que confundía a los dueños.
   */
  campos: readonly Campo[];
  /** Etiquetas propias; lo que falte usa ETIQUETA_BASE. */
  etiquetas?: Partial<Record<Campo, string>>;
  /** La foto puede verse en blanco y negro o en color (interruptor en el editor). */
  fotoBN?: true;
  /** Platos, fotos o etiquetas de la sección (pestaña aparte en el editor). */
  relacionado?: Relacionado;
  /** Fondo de la sección en el sitio: solo pinta el mosaico del admin. */
  tono: "oscuro" | "crema";
}

const TEXTOS = ["subtitulo", "titulo", "cuerpo"] as const;
const TEXTOS_CTA = ["subtitulo", "titulo", "cuerpo", "cta"] as const;
const CAPITULO = ["imagen", "titulo", "cuerpo"] as const;
const HORARIO = { subtitulo: "Horario (línea superior)" } as const;

export const CONTENIDO = {
  // ── Home ──
  home_hero: { grupo: "Home", nombre: "Portada (hero)", donde: "El título grande al entrar al sitio", ruta: "/", editor: "hero", campos: [], tono: "oscuro" },
  home_pub: { grupo: "Home", nombre: "Bloque Pub", donde: "Sección crema con la foto y el texto del pub", ruta: "/#pub", editor: "bloque", campos: ["imagen", "titulo", "cuerpo", "subtitulo"], etiquetas: { imagen: "Foto", subtitulo: "Título de la franja de platos" }, relacionado: { tipo: "destacados", nombre: "Platos destacados" }, tono: "crema" },
  home_museo: { grupo: "Home", nombre: "Bloque Museo", donde: "Sección oscura del museo", ruta: "/#museo", editor: "bloque", campos: TEXTOS, relacionado: { tipo: "fotos", soloHome: true, nombre: "Fotos" }, tono: "oscuro" },

  // ── Pub ── (en el orden de la página: un día, de mañana a noche)
  pub: { grupo: "Pub", nombre: "Encabezado de la página", donde: "La foto grande al entrar a /pub", ruta: "/pub", editor: "bloque", campos: ["imagen", "subtitulo", "titulo", "cuerpo", "cta"], etiquetas: { cuerpo: "Bajada" }, tono: "oscuro" },
  pub_espacio: { grupo: "Pub", nombre: "Nuestro espacio", donde: "Textos de la galería del local", ruta: "/pub#espacio", editor: "bloque", campos: TEXTOS, relacionado: { tipo: "fotos", soloHome: false, nombre: "Fotos" }, tono: "crema" },
  pub_cafe: { grupo: "Pub", nombre: "Café", donde: "Sección de café y desayunos", ruta: "/pub#cafe", editor: "bloque", campos: TEXTOS_CTA, etiquetas: HORARIO, relacionado: { tipo: "platos", faceta: "cafe", nombre: "Productos" }, tono: "crema" },
  pub_ejecutivo: { grupo: "Pub", nombre: "Mediodía", donde: "Menú ejecutivo (banda oscura)", ruta: "/pub#ejecutivo", editor: "bloque", campos: TEXTOS_CTA, etiquetas: HORARIO, relacionado: { tipo: "platos", faceta: "ejecutivo", nombre: "Platos" }, tono: "oscuro" },
  pub_cocina: { grupo: "Pub", nombre: "La cocina", donde: "Mosaico de platos principales", ruta: "/pub#cocina", editor: "bloque", campos: TEXTOS_CTA, etiquetas: HORARIO, relacionado: { tipo: "platos", faceta: "cocina", nombre: "Platos" }, tono: "crema" },
  pub_variedades: { grupo: "Pub", nombre: "Variedades (wraps)", donde: "Título de la fila de wraps", ruta: "/pub#cocina", editor: "bloque", campos: ["titulo"], etiquetas: { titulo: "Título de la fila" }, relacionado: { tipo: "platos", faceta: "variedad", nombre: "Platos" }, tono: "crema" },
  pub_sello_1: { grupo: "Pub", nombre: "Sello 1", donde: "Franja de sellos bajo la cocina", ruta: "/pub#cocina", editor: "bloque", campos: ["titulo", "cuerpo"], tono: "crema" },
  pub_sello_2: { grupo: "Pub", nombre: "Sello 2", donde: "Franja de sellos bajo la cocina", ruta: "/pub#cocina", editor: "bloque", campos: ["titulo", "cuerpo"], tono: "crema" },
  pub_hh: { grupo: "Pub", nombre: "Happy hour", donde: "Horario, foto y qué entra", ruta: "/pub#happyhour", editor: "bloque", campos: ["imagen", "subtitulo", "titulo", "cuerpo", "lista", "cta"], etiquetas: { imagen: "Foto", subtitulo: "Horario (línea superior)", lista: "Qué entra en el Happy Hour" }, tono: "oscuro" },
  pub_barra: { grupo: "Pub", nombre: "Barra de autor", donde: "Sección de cócteles", ruta: "/pub#barra", editor: "bloque", campos: TEXTOS_CTA, relacionado: { tipo: "platos", faceta: "barra_autor", nombre: "Tragos" }, tono: "oscuro" },
  pub_whisky: { grupo: "Pub", nombre: "Colección de whisky", donde: "Textos del carrusel de whisky", ruta: "/pub#whisky", editor: "bloque", campos: TEXTOS_CTA, relacionado: { tipo: "whiskies", nombre: "Etiquetas" }, tono: "oscuro" },

  // ── Museo / Agenda ──
  museo: { grupo: "Museo", nombre: "Portada y recorrido", donde: "La portada de /museo y las fotos del recorrido histórico", ruta: "/museo", editor: "bloque", campos: ["imagen", "subtitulo", "titulo", "cta", "cuerpo"], etiquetas: { cuerpo: "Introducción (debajo de la foto, con letra capital)" }, relacionado: { tipo: "recorrido", nombre: "Fotos del recorrido" }, fotoBN: true, tono: "oscuro" },
  agenda: { grupo: "Agenda", nombre: "Encabezado de la página", donde: "El título de la cartelera", ruta: "/agenda", editor: "bloque", campos: ["imagen", "subtitulo", "titulo"], tono: "oscuro" },

  // ── Nosotros ── (un campo vacío muestra el respaldo de nosotros/Capitulos.tsx)
  nosotros_idea: { grupo: "Nosotros", nombre: "Capítulo 1", donde: "El primer capítulo de la historia (La idea)", ruta: "/nosotros#idea", editor: "bloque", campos: CAPITULO, etiquetas: { imagen: "Foto" }, tono: "crema" },
  nosotros_inicios: { grupo: "Nosotros", nombre: "Capítulo 2", donde: "El segundo capítulo de la historia (Los inicios)", ruta: "/nosotros#inicios", editor: "bloque", campos: CAPITULO, etiquetas: { imagen: "Foto" }, tono: "crema" },
  nosotros_hoy: { grupo: "Nosotros", nombre: "Capítulo 3", donde: "El tercer capítulo de la historia (Hoy)", ruta: "/nosotros#hoy", editor: "bloque", campos: CAPITULO, etiquetas: { imagen: "Foto" }, tono: "crema" },
} as const satisfies Record<string, EntradaContenido>;

export type ContenidoClave = keyof typeof CONTENIDO;

/** Tupla no vacía: es lo que pide z.enum(). */
export const CONTENIDO_CLAVES = Object.keys(CONTENIDO) as [ContenidoClave, ...ContenidoClave[]];

/** Claves que se listan (y se traen de la DB) en /contenido. */
export const CLAVES_EN_CONTENIDO = CONTENIDO_CLAVES.filter((c) => CONTENIDO[c].grupo !== null);

/** Orden de los grupos en /contenido. */
export const GRUPOS_CONTENIDO: readonly GrupoContenido[] = ["Home", "Pub", "Museo", "Agenda", "Nosotros"];

/**
 * Guard para valores que llegan de afuera (FormData, args de una action).
 * Object.hasOwn y no `in`: "__proto__" o "toString" no deben pasar.
 */
export function isContenidoClave(v: unknown): v is ContenidoClave {
  return typeof v === "string" && Object.hasOwn(CONTENIDO, v);
}

const ETIQUETA_BASE: Record<Campo, string> = {
  imagen: "Foto de fondo",
  subtitulo: "Línea superior",
  titulo: "Título",
  cuerpo: "Texto",
  lista: "Ítems",
  cta: "Botón",
};

/** Lectura tipada de una entrada (el `as const` deja uniones incómodas de leer). */
export function entrada(clave: ContenidoClave): EntradaContenido {
  return CONTENIDO[clave];
}

export function etiqueta(clave: ContenidoClave, campo: Campo): string {
  return entrada(clave).etiquetas?.[campo] ?? ETIQUETA_BASE[campo];
}

/** Ruta a revalidar tras editar la clave ("/pub#cafe" → "/pub"). */
export function rutaRevalidar(clave: ContenidoClave): string {
  return CONTENIDO[clave].ruta.split("#")[0] || "/";
}

/** Claves de un grupo, en el orden en que aparecen en la página. */
export function clavesDeGrupo(grupo: GrupoContenido): ContenidoClave[] {
  return CLAVES_EN_CONTENIDO.filter((c) => CONTENIDO[c].grupo === grupo);
}

export function isGrupoContenido(v: unknown): v is GrupoContenido {
  return typeof v === "string" && (GRUPOS_CONTENIDO as readonly string[]).includes(v);
}
