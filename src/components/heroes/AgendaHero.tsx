// src/components/heroes/AgendaHero.tsx
// Encabezado de /agenda. Componente puro (solo props): lo usan la página
// pública y el espejo del editor, así nunca divergen.
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import Volanta from "@/components/shared/Volanta";
import type { HeroContenido } from "./types";

export default function AgendaHero({ c }: { c: HeroContenido | null }) {
  return (
    <>
        {/* Sección Hero */}
        {/* Altura mínima, no fija: un título largo la estira en vez de quedar tapado por la cabecera. */}
        <section className="relative flex items-end min-h-[38vh] lg:min-h-[45vh] w-full">
          {c?.imagen_url ? (
            <Image
              src={getOptimizedImageUrl(c.imagen_url, 1920, 900)}
              alt={c.alt_texto || "Shows en vivo en Beatmemo"}
              fill
              className="object-cover opacity-60"
              priority
              sizes="100vw"
            />
          ) : (
            <div className="absolute inset-0 bg-brand-black-100" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black-200 via-brand-black-200/60 to-transparent" />
          <div className="relative w-full max-w-7xl mx-auto p-6 pt-12 lg:p-16 flex flex-col">
            <Volanta>{c?.subtitulo}</Volanta>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-7xl leading-tight text-brand-white-100 text-balance">
              {c?.titulo || "La cartelera"}
            </h1>
          </div>
        </section>
    </>
  );
}
