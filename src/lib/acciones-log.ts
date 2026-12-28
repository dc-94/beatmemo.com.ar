// src/lib/acciones-log.ts
// Fuente única del historial de actividad: cómo se lee cada acción y en qué
// grupo del filtro va. Acción nueva en un logAdminAction() = una línea acá.

export const GRUPOS_ACCION = {
  "Ingresos": {
    LOGIN_SUCCESS: "Entró al panel",
  },
  "Agenda": {
    CREATE_SHOW: "Creó un evento",
    UPDATE_SHOW: "Editó un evento",
    SOFT_DELETE_SHOW: "Archivó un evento",
    HARD_DELETE_SHOW: "Borró un evento para siempre",
    ARCHIVE_SHOWS_MONTH: "Archivó un mes de eventos",
    CREATE_CICLO: "Creó un ciclo",
    UPDATE_CICLO: "Editó un ciclo",
    DELETE_CICLO: "Eliminó un ciclo",
  },
  "Promociones": {
    CREATE_PROMO: "Creó una promoción",
    UPDATE_PROMO: "Editó una promoción",
    SOFT_DELETE_PROMO: "Eliminó una promoción",
  },
  "Pub": {
    CREATE_PUB_ITEM: "Agregó un plato o trago",
    UPDATE_PUB_ITEM: "Editó un plato o trago",
    SOFT_DELETE_PUB_ITEM: "Eliminó un plato o trago",
    CREATE_WHISKY: "Agregó un whisky",
    UPDATE_WHISKY: "Editó un whisky",
    SOFT_DELETE_WHISKY: "Eliminó un whisky",
    CREATE_ESPACIO: "Agregó una foto del local",
    UPDATE_ESPACIO: "Editó una foto del local",
    SOFT_DELETE_ESPACIO: "Eliminó una foto del local",
  },
  "Cartas": {
    CREATE_MENU: "Creó una carta",
    UPDATE_MENU: "Editó una carta",
    SOFT_DELETE_MENU: "Eliminó una carta",
    REORDER_MENUS: "Cambió el orden de las cartas",
    UPLOAD_MENU_PDF: "Subió el PDF de una carta",
  },
  "Museo y audioguía": {
    CREATE_MUSEO_GALERIA: "Agregó una foto del museo",
    UPDATE_MUSEO_GALERIA: "Editó una foto del museo",
    SOFT_DELETE_MUSEO_GALERIA: "Eliminó una foto del museo",
    REORDER_MUSEO_GALERIA: "Cambió el orden de las fotos del museo",
    CREATE_AUDIOGUIA: "Agregó una pista a la audioguía",
    UPDATE_AUDIOGUIA: "Editó una pista de la audioguía",
    DELETE_AUDIOGUIA: "Eliminó una pista de la audioguía",
    REORDER_AUDIOGUIA: "Cambió el orden de la audioguía",
  },
  "Rooftop": {
    UPDATE_ROOFTOP_TEXTOS: "Editó los textos del Rooftop",
    CREATE_ROOFTOP: "Agregó contenido al Rooftop",
    UPDATE_ROOFTOP: "Editó contenido del Rooftop",
    SOFT_DELETE_ROOFTOP: "Eliminó contenido del Rooftop",
    REORDER_ROOFTOP: "Cambió el orden en el Rooftop",
  },
  "Textos y configuración": {
    UPDATE_HOME_HERO: "Editó la portada del inicio",
    UPDATE_SITE_CONTENT: "Editó los textos de una página",
    UPDATE_LISTA: "Editó la lista del happy hour",
    UPDATE_CONFIG: "Editó la configuración",
    ACTIVAR_CONSTRUCCION: "Puso el sitio en construcción",
    DESACTIVAR_CONSTRUCCION: "Publicó el sitio completo",
  },
  "Usuarios": {
    INVITE_ADMIN: "Invitó a una persona",
    RESEND_INVITE: "Reenvió una invitación",
    DELETE_INVITE: "Borró una invitación",
    DENY_INVITE: "Bloqueó un correo",
    UPDATE_ROLE: "Cambió los permisos de una persona",
    REVOKE_ADMIN: "Le quitó el acceso a una persona",
  },
} as const satisfies Record<string, Record<string, string>>;

const TEXTOS = new Map<string, string>(Object.values(GRUPOS_ACCION).flatMap((g) => Object.entries(g)));

/** Para el filtro que llega por la URL: solo acciones que existen. */
export const esAccion = (v: string) => TEXTOS.has(v);

export const textoAccion = (accion: string) => TEXTOS.get(accion) ?? "Hizo otro cambio";
