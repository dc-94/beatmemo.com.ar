// src/components/heroes/PubHero.tsx
// Encabezado de /pub. Componente puro: lo usan la página pública y el espejo.
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import CTALink from "@/components/shared/CTALink";
import type { HeroContenido } from "./types";

export default function PubHero({ c }: { c: HeroContenido | null }) {
  // Sin id: el ancla "espacio" es la galería, no el hero.
  return (
        <section className="relative h-[70vh] w-full">
          {c?.imagen_url ? (
            <Image src={getOptimizedImageUrl(c.imagen_url, 1920, 1080)} alt={c.alt_texto || "Ambiente del pub Beatmemo"} fill className="object-cover" priority sizes="100vw" />
          ) : (
            <div className="absolute inset-0 bg-[#141414]" />
          )}
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute bottom-16 left-4 lg:left-16 right-4 lg:right-16 text-white">
            <span className="text-[#E6C987] uppercase tracking-[0.4em] text-[10px] font-bold mb-4 block">
              {c?.subtitulo || "Gastronomía & Barra"}
            </span>
            <h1 className="font-serif text-5xl lg:text-7xl font-bold mb-6">{c?.titulo || "Classic Pub."}</h1>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              {c?.cuerpo && <p className="text-white/80 text-sm lg:text-base leading-relaxed max-w-xl">{c.cuerpo}</p>}
              {c?.cta_mostrar && c.cta_texto && c.cta_link && (
                <div className="shrink-0"><CTALink href={c.cta_link} texto={c.cta_texto} /></div>
              )}
            </div>
          </div>
        </section>
  );
}
