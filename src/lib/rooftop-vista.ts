// src/lib/rooftop-vista.ts
// La forma de los datos que dibujan los componentes de /rooftop, y las reglas de
// qué se muestra cuando falta contenido. Las usan la página pública y la vista en
// vivo del panel: por eso lo que se ve al editar es lo que va a salir.
import { HERO_IMAGENES, SERVICIOS, SERVICIOS_IMAGEN, TIPOS_EVENTO } from "@/lib/rooftop-data";

export interface PortadaRooftop {
  subtitulo: string;
  titulo: string;
  cuerpo: string;
  cta_label: string;
  cta_url: string;
  imagenes: string[];
}
export interface TipoEventoRooftop {
  id: string;
  /** Las dos partes se dibujan pegadas: el espacio, si va, está al inicio de `titulo_light`. */
  titulo_strong: string;
  titulo_light: string;
  descripcion: string;
  imagenes: string[];
}
export interface ServicioRooftop { id: string; texto: string; detalle: string }
export interface FotoRooftop { id: string; imagen_url: string; subtitulo: string; ancho: number; alto: number }
export interface MarcaRooftop { id: string; logo_url: string; nombre: string }

export interface ContenidoRooftop {
  portada: PortadaRooftop;
  tipos: TipoEventoRooftop[];
  servicios: { subtitulo: string; titulo: string; imagen_url: string; items: ServicioRooftop[] };
  descubri: { subtitulo: string; titulo: string; fotos: FotoRooftop[] };
  marcas: MarcaRooftop[];
}

export const CONTENIDO_VACIO: ContenidoRooftop = {
  portada: { subtitulo: "", titulo: "", cuerpo: "", cta_label: "Cotizá tu evento", cta_url: "#cotizar", imagenes: [] },
  tipos: [],
  servicios: { subtitulo: "Todo incluido", titulo: "Servicios", imagen_url: "", items: [] },
  descubri: { subtitulo: "El espacio", titulo: "Descubrí el rooftop", fotos: [] },
  marcas: [],
};

/**
 * Portada, tipos y servicios no pueden quedar en blanco: mientras no haya nada
 * visible cargado se ve lo que el sitio ya mostraba (rooftop-data.ts).
 * Descubrí y Marcas no se completan: sin contenido real, no aparecen.
 */
export function completarRooftop(c: ContenidoRooftop): ContenidoRooftop {
  return {
    ...c,
    portada: {
      ...c.portada,
      titulo: c.portada.titulo || "Un nuevo espacio para tus eventos.",
      imagenes: c.portada.imagenes.length > 0 ? c.portada.imagenes : HERO_IMAGENES,
    },
    tipos:
      c.tipos.length > 0
        ? c.tipos
        : TIPOS_EVENTO.map((t) => ({
            id: t.id,
            titulo_strong: t.titulo.strong,
            titulo_light: t.titulo.light,
            descripcion: t.descripcion,
            imagenes: t.imagenes,
          })),
    servicios: {
      ...c.servicios,
      imagen_url: c.servicios.imagen_url || SERVICIOS_IMAGEN,
      items: c.servicios.items.length > 0 ? c.servicios.items : SERVICIOS.map((s) => ({ id: s.texto, texto: s.texto, detalle: s.detalle ?? "" })),
    },
  };
}
