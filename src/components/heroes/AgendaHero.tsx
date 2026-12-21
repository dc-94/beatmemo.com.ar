// src/components/heroes/AgendaHero.tsx
// Encabezado de /agenda. Componente puro (solo props): lo usan la página
// pública y el espejo del editor, así nunca divergen.
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { HeroContenido } from "./types";

export default function AgendaHero({ c }: { c: HeroContenido | null }) {
  return (
    <>
        {/* Sección Hero */}
        <section className="relative h-[38vh] lg:h-[45vh] w-full">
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
          <div className="absolute bottom-0 left-0 w-full p-6 lg:p-16 max-w-7xl mx-auto flex flex-col justify-end">
            <span className="text-[#C5A059] uppercase tracking-[0.4em] text-[10px] font-bold mb-4">
              {c?.subtitulo || "Música en vivo"}
            </span>
            <h1 className="font-serif text-5xl lg:text-7xl font-bold leading-tight text-brand-white-100">
              {c?.titulo || "La Cartelera."}
            </h1>
          </div>
        </section>
    </>
  );
}
