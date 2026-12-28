// src/components/construccion/EnConstruccion.tsx
// Inicio mientras el sitio está en construcción: el aviso y el horario, y
// después la carta y los próximos shows. Al Rooftop se entra desde la cabecera.
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HorarioSemana from "@/components/construccion/HorarioSemana";
import ProximasFechas, { TITULO_BLOQUE } from "@/components/construccion/ProximasFechas";
import { diaComercialAR, semanaDeHorarios, type FranjaHoraria } from "@/lib/horarios";

/** Foto de fondo. Para cambiarla alcanza con reemplazar esta ruta. */
const FOTO = "/construccion/cabina.jpg";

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
        className="absolute inset-x-0 -top-48 -z-10 h-[42rem] opacity-35 mix-blend-lighten [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent_20%,black_85%),linear-gradient(to_bottom,transparent_16%,black_30%,black_50%,transparent)] lg:top-0 lg:left-[38%] lg:h-[64rem] lg:opacity-60 lg:[mask-image:linear-gradient(to_right,transparent,black_55%,black_80%,transparent),linear-gradient(to_bottom,transparent,black_15%,black_55%,transparent)]"
      >
        <Image src={FOTO} alt="" fill priority sizes="(max-width: 1024px) 100vw, 62vw" className="object-cover object-left lg:object-[70%_35%]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-24 lg:pb-32">
        <div className="lg:max-w-[42rem]">
          <header className="pt-4 pb-7 lg:pt-16 lg:pb-14">
            <h1 className="font-serif text-brand-white-100 text-[2.5rem] sm:text-6xl xl:text-7xl leading-[1.08] tracking-[-0.02em]">
              Sitio en <br />
              construcción
            </h1>
            <p className="mt-3 lg:mt-6 font-sans text-brand-white-200 text-xl lg:text-2xl leading-relaxed">
              Nuestro bar y museo te esperan
            </p>
            {semana && <HorarioSemana semana={semana} hoyInicial={diaComercialAR()} />}
          </header>

          <div className="space-y-9 lg:space-y-16">
            {/* Se toca entero: la flecha y la línea dorada lo indican. */}
            <Link
              href="/qr"
              className="group block border-b-2 border-brand-gold pb-4 transition-colors duration-300 hover:border-gold-claro focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-8 focus-visible:ring-offset-brand-black-100 lg:pb-6"
            >
              <span className="flex items-center justify-between gap-4">
                <span className={TITULO_BLOQUE}>Mirá nuestra carta</span>
                <ArrowRight
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="size-7 shrink-0 text-brand-gold transition-transform duration-300 group-hover:translate-x-1 group-active:translate-x-1 motion-reduce:transition-none lg:size-8"
                />
              </span>
              <span className="mt-1.5 block font-sans text-base text-brand-white-200">Cocina, barra y happy hour</span>
            </Link>

            <ProximasFechas whatsappNumero={whatsappNumero} />
          </div>
        </div>
      </div>
    </div>
  );
}
