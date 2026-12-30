// src/app/(site)/museo/page.tsx
import type { ReactNode } from "react";
import Link from "next/link";
import MuseoTimeline, { type Hito } from "@/components/museo/MuseoTimeline";
import { whatsappLink, WA_MESSAGES } from "@/lib/config";
import { metadataPagina } from "@/lib/metadata";
import { exigirSitioAbierto } from "@/lib/construccion";
import { getSiteContent } from "@/lib/site-content";
import MuseoHero from "@/components/heroes/MuseoHero";
import { getSiteConfig } from "@/lib/site-config";
import MuseoGaleria from "@/components/museo/MuseoGaleria";
import { getRecorridoMuseo } from "@/lib/museo-galeria";
import { MIN_FOTOS_RECORRIDO } from "@/lib/contenido-registro";
import EscuelasAviso from "@/components/museo/EscuelasAviso";

export const metadata = metadataPagina({
  ruta: "/museo",
  titulo: "Museo Beatle",
  descripcion:
    "Una colección privada de objetos históricos sobre la carrera de The Beatles, en Rosario. Visitas libres todos los días y guiadas para grupos y escuelas.",
  imagen: "/og/museo.jpg",
  social: { descripcion: "Una colección privada sobre la historia de los Fab Four, en Rosario." },
});

// Red de seguridad: si la base falla al regenerar, la página se recupera sola.
export const revalidate = 600;

/** Se ve mientras no haya suficientes fotos cargadas para la galería. */
const LINEA_DE_TIEMPO: Hito[] = [
  {
    anio: "1940",
    titulo: "Cuatro chicos de Liverpool",
    texto: "Ese año nacen John y Ringo. Paul llega en 1942 y George en 1943. Crecen en una ciudad portuaria que sale de la guerra.",
  },
  {
    anio: "1957",
    titulo: "Una fiesta de parroquia",
    texto: "El 6 de julio, en el barrio de Woolton, tocan los Quarrymen, la banda que John había armado el año anterior. Ese día le presentan a un chico de 15 que toca la guitarra: Paul.",
  },
  {
    anio: "1963",
    titulo: "Un disco en un día",
    texto: "Graban la mayor parte de «Please Please Me» en una sola jornada en los estudios de EMI. Sale en marzo y antes de fin de año ya se habla de beatlemanía.",
  },
  {
    anio: "1966",
    titulo: "Se bajan del escenario",
    texto: "El 29 de agosto dan su último concierto con entrada, en Candlestick Park, San Francisco. En noviembre se encierran a grabar lo que en 1967 va a ser «Sgt. Pepper's».",
  },
  {
    anio: "1970",
    titulo: "Cada uno por su lado",
    texto: "La última vez que habían tocado juntos en público fue en una terraza, la de Apple, el 30 de enero de 1969. Un año después la separación es oficial.",
  },
];

export default async function MuseoPage() {
  await exigirSitioAbierto();

  const [contenido, config, fotos] = await Promise.all([getSiteContent("museo"), getSiteConfig(), getRecorridoMuseo()]);
  const { guia_gratuita } = config.museo_visitas;
  const conGaleria = fotos.length >= MIN_FOTOS_RECORRIDO;

  return (
    // overflow-x-clip y no overflow-hidden: con hidden el sticky de la galería no funciona.
    <div className="min-h-screen bg-brand-black-200 text-brand-white-100 overflow-x-clip font-sans">
      <MuseoHero c={contenido} />

      <p className="mx-auto max-w-7xl px-4 py-8 text-lg leading-relaxed text-brand-white-200 sm:px-6 lg:px-16 lg:text-xl">
        La visita libre es gratuita, con audioguía, todos los días desde la apertura hasta el cierre. También hay visita guiada gratuita: {guia_gratuita.dia.toLowerCase()} a las {guia_gratuita.hora}.{" "}
        <a href="#visitas" className="text-brand-white-100 underline decoration-brand-gold underline-offset-4 hover:decoration-2">
          Ver visitas privadas y para escuelas
        </a>
      </p>

      {!conGaleria && (
        <section className="mx-auto max-w-6xl px-4 py-12 lg:py-20" aria-label="Historia de The Beatles">
          <MuseoTimeline hitos={LINEA_DE_TIEMPO} />
        </section>
      )}

      {/* AUDIOGUÍA */}
      <section className="w-full bg-brand-black-100 px-4 py-16 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 className="font-serif text-3xl leading-tight text-gold-claro lg:text-5xl">Llevate a alguien que te cuente</h2>
          <p className="text-lg leading-relaxed text-brand-white-200 lg:text-xl">
            Escaneá el código QR de la entrada y escuchá la audioguía en tu idioma, al ritmo que quieras.
          </p>
        </div>
      </section>

      {/* OPCIONES DE VISITA */}
      <section id="visitas" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 lg:py-24">
        <h2 className="font-serif text-3xl text-brand-white-100 lg:text-5xl">Planificá tu visita</h2>

        <dl className="mt-8 border-b border-brand-black-300 lg:mt-12">
          <Opcion titulo="Visita libre">Gratuita, con audioguía. Todos los días, desde la apertura hasta el cierre.</Opcion>
          <Opcion titulo="Visita guiada gratuita">
            {guia_gratuita.dia} a las {guia_gratuita.hora}. {guia_gratuita.nota}
          </Opcion>
          <Opcion titulo="Visita guiada privada">
            <a href={whatsappLink(WA_MESSAGES.visitaGuiada, config.whatsapp_numero)} target="_blank" rel="noopener noreferrer" className={`toque inline-block ${ENLACE}`}>
              Consultar por WhatsApp
            </a>
          </Opcion>
          <Opcion titulo="Escuelas">
            {config.museo_visitas.escuelas.reservas_modo === "mensaje" ? (
              <EscuelasAviso escuelas={config.museo_visitas.escuelas} variant="inline" />
            ) : (
              <>
                {config.museo_visitas.escuelas.idiomas_nota}{" "}
                <Link href="/museo/visitas-guiadas#reservar" className={ENLACE}>Reservar para una escuela</Link>
              </>
            )}
          </Opcion>
        </dl>
      </section>

      {/* RECORRIDO EN FOTOS */}
      {conGaleria && <MuseoGaleria fotos={fotos} />}
    </div>
  );
}

const ENLACE = "text-brand-white-100 underline decoration-brand-gold underline-offset-4 hover:decoration-2";

function Opcion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-t border-brand-black-300 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-12">
      <dt className="font-serif text-xl text-gold-claro lg:text-2xl">{titulo}</dt>
      <dd className="text-lg leading-relaxed text-brand-white-200">{children}</dd>
    </div>
  );
}
