// src/components/construccion/EnConstruccion.tsx
// Inicio mientras el sitio está en construcción: el aviso y el horario, y
// después la carta, los próximos shows y el Rooftop, en ese orden.
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import HorarioSemana from "@/components/construccion/HorarioSemana";
import ProximasFechas from "@/components/construccion/ProximasFechas";
import RooftopWordmark from "@/components/rooftop/RooftopWordmark";
import { diaComercialAR, semanaDeHorarios, type FranjaHoraria } from "@/lib/horarios";

/** Foto de fondo. Para cambiarla alcanza con reemplazar esta ruta. */
const FOTO = "/construccion/cabina.jpg";

/** Renglón que lleva a otra página: el nombre a la izquierda, qué hay a la derecha. */
function Acceso({ href, texto, children }: { href: string; texto: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-2 border-y border-brand-black-300 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:py-8 transition-colors duration-300 hover:border-brand-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
    >
      <span className="font-serif text-3xl lg:text-4xl leading-tight text-brand-white-100">{children}</span>
      <span className="font-sans text-base text-brand-white-200">{texto}</span>
    </Link>
  );
}

export default function EnConstruccion({
  whatsappNumero,
  horarios,
}: {
  whatsappNumero: string;
  horarios: FranjaHoraria[];
}) {
  const semana = semanaDeHorarios(horarios);

  return (
    <div className="relative isolate overflow-hidden bg-brand-black-100">
      {/* La foto va detrás del texto. La máscara borra sus bordes, y "lighten"
          deja ver solo lo más claro que el fondo: por eso no se nota el recorte. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-28 -z-10 h-[42rem] opacity-35 mix-blend-lighten [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent_20%,black_85%),linear-gradient(to_bottom,transparent_16%,black_30%,black_50%,transparent)] lg:top-0 lg:left-[38%] lg:h-[64rem] lg:opacity-60 lg:[mask-image:linear-gradient(to_right,transparent,black_55%,black_80%,transparent),linear-gradient(to_bottom,transparent,black_15%,black_55%,transparent)]"
      >
        <Image src={FOTO} alt="" fill priority sizes="(max-width: 1024px) 100vw, 62vw" className="object-cover object-left lg:object-[70%_35%]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-24 lg:pb-32">
        <div className="lg:max-w-[42rem]">
          <header className="pt-10 pb-14 lg:pt-20 lg:pb-20">
            <h1 className="font-serif text-brand-white-100 text-[2.5rem] sm:text-6xl xl:text-7xl leading-[1.08] tracking-[-0.02em]">
              Sitio en <br />
              construcción
            </h1>
            <p className="mt-6 lg:mt-8 font-sans text-brand-white-200 text-lg lg:text-xl leading-relaxed">
              Nuestro bar y museo te esperan
            </p>
            {semana && <HorarioSemana semana={semana} hoyInicial={diaComercialAR()} />}
          </header>

          <div className="space-y-14 lg:space-y-20">
            <Acceso href="/qr" texto="Cocina, barra y happy hour">
              Nuestra carta
            </Acceso>

            <ProximasFechas whatsappNumero={whatsappNumero} />

            <Acceso href="/rooftop" texto="Cotizá tu evento en la terraza">
              <RooftopWordmark title="Rooftop" className="w-40 lg:w-52" />
            </Acceso>
          </div>
        </div>
      </div>
    </div>
  );
}
