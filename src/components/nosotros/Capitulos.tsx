// src/components/nosotros/Capitulos.tsx
// La historia del bar en tres capítulos, con la foto alternando de lado en
// computadora. Lo que se cargue en el panel (Contenido web > Nosotros) pisa el
// texto o la foto de acá, campo por campo: lo que falte sigue saliendo de RESPALDO.
import Image from "next/image";
import type { SiteContent } from "@/lib/site-content";
import { getOptimizedImageUrl } from "@/lib/utils";

export const CLAVES_CAPITULOS = ["nosotros_idea", "nosotros_inicios", "nosotros_hoy"] as const;
type ClaveCapitulo = (typeof CLAVES_CAPITULOS)[number];

interface Capitulo {
  /** Ancla de la sección. Es la misma que usa contenido-registro.ts. */
  id: string;
  titulo: string;
  /** Una línea en blanco separa párrafos. */
  cuerpo: string;
  imagen: string;
  alt: string;
}

const RESPALDO: Record<ClaveCapitulo, Capitulo> = {
  nosotros_idea: {
    id: "idea",
    titulo: "La idea",
    cuerpo: `Beatmemo nació de las vivencias adolescentes de los años 60, una época marcada por la música y, sobre todo, por los Beatles. Discos, recortes de revistas, fotografías, firmas, merchandising y otros objetos se fueron reuniendo con el tiempo, hasta formar una colección que merecía ser compartida.

¿Y por qué un pub? Porque, además de ser espacios que los Beatles frecuentaban, los pubs son mucho más que un lugar donde tomar una cerveza: son puntos de encuentro, de conversación y de intercambio. Y cuando la música suena en vivo, el pub se transforma sin perder su esencia acogedora.`,
    imagen: "/nosotros/idea.jpg",
    alt: "Foto antigua en blanco y negro: un grupo de chicas sonríe con un banderín de los Beatles",
  },
  nosotros_inicios: {
    id: "inicios",
    titulo: "Los inicios",
    cuerpo: `Beatmemo nació en 2012 de la mano de Ricardo Miechi y su familia, después de un largo año de reformas para recuperar el estilo original de la casa de la esquina de Oroño y Güemes.

Fue pensado como un espacio que integra la historia de los Beatles, la música en vivo y el ambiente de un pub inglés.`,
    imagen: "/placeholders/hero/fachada.jpeg",
    alt: "La casa de Beatmemo de noche, en la esquina de Oroño y Güemes",
  },
  nosotros_hoy: {
    id: "hoy",
    titulo: "Hoy",
    cuerpo: `Ubicado en Pichincha, una de las zonas más emblemáticas de Rosario, Beatmemo se consolidó con el tiempo como un punto de referencia en la ciudad: no solo como bar, sino como espacio cultural activo, con programación estable y una identidad muy definida.`,
    imagen: "/construccion/cabina.jpg",
    alt: "La cabina telefónica roja, dentro de Beatmemo",
  },
};

export default function Capitulos({ contenidos }: { contenidos: (SiteContent | null)[] }) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-16 px-4 py-14 lg:gap-28 lg:py-24">
      {CLAVES_CAPITULOS.map((clave, i) => {
        const base = RESPALDO[clave];
        const c = contenidos.find((x) => x?.clave === clave);
        const imagen = c?.imagen_url ? getOptimizedImageUrl(c.imagen_url, 1200, 960) : base.imagen;
        // La descripción de respaldo solo vale para la foto de respaldo.
        const alt = c?.imagen_url ? c.alt_texto || "" : base.alt;

        return (
          <section key={clave} id={base.id} className="grid scroll-mt-24 items-center gap-6 lg:grid-cols-2 lg:gap-20">
            <div className={`relative aspect-[5/4] overflow-hidden bg-[#E5E1D8] ${i % 2 === 1 ? "lg:order-2" : ""}`}>
              <Image src={imagen} alt={alt} fill className="object-cover" sizes="(max-width: 1023px) 100vw, 50vw" />
            </div>
            <div>
              <h2 className="font-serif text-3xl leading-tight lg:text-5xl">{c?.titulo || base.titulo}</h2>
              <p className="mt-4 max-w-xl whitespace-pre-line text-lg leading-relaxed text-[#3A3A3A] lg:mt-6 lg:text-xl">
                {c?.cuerpo || base.cuerpo}
              </p>
            </div>
          </section>
        );
      })}
    </div>
  );
}
