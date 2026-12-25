// src/components/construccion/EnConstruccion.tsx
// Inicio mientras el sitio está en construcción: el aviso, el horario, las próximas
// fechas y las otras dos páginas abiertas (Rooftop y carta), con una sola foto.
import Image from "next/image";
import Link from "next/link";
import HorarioSemana from "@/components/construccion/HorarioSemana";
import ProximasFechas from "@/components/construccion/ProximasFechas";
import { diaComercialAR, semanaDeHorarios, type FranjaHoraria } from "@/lib/horarios";

const OTRAS_PAGINAS = [
  { href: "/rooftop", titulo: "Rooftop", texto: "Cotizá tu evento en la terraza" },
  { href: "/qr", titulo: "La carta", texto: "Cocina, barra y happy hour" },
] as const;

export default function EnConstruccion({
  whatsappNumero,
  horarios,
}: {
  whatsappNumero: string;
  horarios: FranjaHoraria[];
}) {
  const semana = semanaDeHorarios(horarios);

  return (
    // En el celular va todo en una columna. En escritorio la foto ocupa la
    // derecha, hasta el borde, y acompaña mientras se baja por el texto.
    <div className="bg-brand-black-100 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="px-4 lg:pl-[max(1rem,calc((100vw-80rem)/2+1rem))] lg:pr-16 xl:pr-24">
        <header className="pt-10 pb-14 lg:pt-20 lg:pb-24">
          <h1 className="font-serif text-brand-white-100 text-[2.5rem] sm:text-6xl xl:text-7xl leading-[1.08] tracking-[-0.02em]">
            Sitio en <br />
            construcción
          </h1>
          <p className="mt-6 lg:mt-8 font-sans text-brand-white-200 text-lg lg:text-xl leading-relaxed">
            Nuestro bar y museo te esperan
          </p>
          {semana && <HorarioSemana semana={semana} hoyInicial={diaComercialAR()} />}
        </header>

        <ProximasFechas whatsappNumero={whatsappNumero} />

        <nav aria-label="Otras páginas" className="py-14 lg:py-24">
          <ul className="border-b border-brand-black-300">
            {OTRAS_PAGINAS.map(({ href, titulo, texto }) => (
              <li key={href} className="border-t border-brand-black-300">
                <Link
                  href={href}
                  className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 lg:py-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  <span className="font-serif text-2xl lg:text-3xl text-brand-white-100 underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-300 group-hover:decoration-brand-gold">
                    {titulo}
                  </span>
                  <span className="font-sans text-base text-brand-white-300 transition-colors duration-300 group-hover:text-brand-white-100">
                    {texto}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative aspect-[3/2] lg:aspect-auto">
        <div className="absolute inset-0 lg:sticky lg:inset-auto lg:top-[var(--chrome-h)] lg:h-[calc(100svh-var(--chrome-h))]">
          <Image
            src="/placeholders/rooftop/1.jpeg"
            alt="Fotos enmarcadas de The Beatles en una pared de Beatmemo"
            fill
            priority
            // En escritorio se recorta a lo alto: el archivo tiene que ser más ancho que la columna.
            sizes="(max-width: 1024px) 100vw, 90vw"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
