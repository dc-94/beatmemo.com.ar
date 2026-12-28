// src/components/heroes/MuseoHero.tsx
// Encabezado de /museo + intro con capitular. Componente puro: lo usan la
// página pública y el espejo del editor.
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import CTALink from "@/components/shared/CTALink";
import Volanta from "@/components/shared/Volanta";
import type { HeroContenido } from "./types";

export default function MuseoHero({ c }: { c: HeroContenido | null }) {
  return (
    <>
        {/* 1. HERO */}
        <section className="relative flex items-end min-h-[60vh] lg:min-h-[70vh] w-full">
          {c?.imagen_url ? (
            <Image
              src={getOptimizedImageUrl(c.imagen_url, 1920, 1080)}
              alt={c.alt_texto || "Museo Beatmemo"}
              fill
              className={`object-cover opacity-60 transition-all duration-1000 ${c.imagen_bn === false ? "" : "grayscale hover:grayscale-0"}`}
              priority
              sizes="100vw"
            />
          ) : (
            <div className="absolute inset-0 bg-brand-black-100" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black-200 via-brand-black-200/40 to-transparent" />
          <div className="relative w-full max-w-7xl mx-auto p-6 pt-24 lg:p-16">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div className="max-w-3xl">
                <Volanta>{c?.subtitulo}</Volanta>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-7xl leading-tight text-balance text-brand-white-100">
                  {c?.titulo || "El museo Beatle de Rosario"}
                </h1>
              </div>

              {/* CTA paralelo al título en desktop, debajo en móvil */}
              {c?.cta_mostrar && c.cta_texto && c.cta_link && (
                <div className="shrink-0">
                  <CTALink href={c.cta_link} texto={c.cta_texto} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. INTRODUCCIÓN EDITORIAL CON DROP CAP */}
        {c?.cuerpo && (
          <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            <p className="text-lg lg:text-xl text-brand-white-200 leading-relaxed">
              <span className="first-letter:float-left first-letter:text-5xl lg:first-letter:text-7xl first-letter:font-serif first-letter:text-brand-gold first-letter:pr-3 first-letter:pt-1 first-letter:leading-none">
                {c.cuerpo}
              </span>
            </p>
          </section>
        )}
    </>
  );
}
