// src/components/heroes/PubHero.tsx
// Encabezado de /pub. Componente puro: lo usan la página pública y el espejo.
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import CTALink from "@/components/shared/CTALink";
import Volanta from "@/components/shared/Volanta";
import type { HeroContenido } from "./types";

export default function PubHero({ c }: { c: HeroContenido | null }) {
  // Sin id: el ancla "espacio" es la galería, no el hero.
  return (
        <section className="relative flex items-end min-h-[70vh] w-full">
          {c?.imagen_url ? (
            <Image src={getOptimizedImageUrl(c.imagen_url, 1920, 1080)} alt={c.alt_texto || "Ambiente del pub Beatmemo"} fill className="object-cover" priority sizes="100vw" />
          ) : (
            <div className="absolute inset-0 bg-[#141414]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />
          <div className="relative w-full px-4 pb-16 pt-24 lg:px-16 text-white">
            <Volanta>{c?.subtitulo}</Volanta>
            <h1 className="font-serif text-5xl lg:text-7xl leading-tight text-balance mb-6">{c?.titulo || "El pub"}</h1>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              {c?.cuerpo && <p className="text-white/90 text-base lg:text-lg leading-relaxed max-w-xl">{c.cuerpo}</p>}
              {c?.cta_mostrar && c.cta_texto && c.cta_link && (
                <div className="shrink-0"><CTALink href={c.cta_link} texto={c.cta_texto} /></div>
              )}
            </div>
          </div>
        </section>
  );
}
