// src/components/pub/CarruselWhisky.tsx
// Carrusel automático de logos de whisky. Client: anima solo en loop.
// Respeta prefers-reduced-motion (WCAG): si el usuario pidió menos animación,
// se vuelve una grilla estática scrolleable a mano.
"use client";

import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { Whisky } from "@/lib/pub-data";

const COL_LABEL: Record<string, string> = {
  blended: "Blended", blended_malts: "Malts", irish: "Irish",
  single_malt: "Single Malt", bourbon: "Bourbon",
};

export default function CarruselWhisky({ whiskies }: { whiskies: Whisky[] }) {
  if (whiskies.length === 0) return null;

  // Duplicamos la lista para que el loop sea continuo (sin salto al reiniciar).
  const loop = [...whiskies, ...whiskies];

   return (
    <div className="w-full overflow-hidden" aria-label="Colección de whiskies">
      <div className="flex gap-8 w-max animate-whisky-scroll motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center">
        {loop.map((w, i) => (
          <div key={`${w.id}-${i}`} className="flex-none w-[150px] text-center relative" aria-hidden={i >= whiskies.length ? true : undefined}>
            {w.tiene_hh && (
              <span className="absolute top-1 right-2 z-10 text-sm text-gold-claro bg-black/70 px-1.5">Happy hour</span>
            )}
            {/* Cuadrado 1:1: el logo se ajusta adentro sin desbordar (contain) */}
            <div className="relative w-[120px] h-[120px] mx-auto mb-3 bg-white/[0.03] rounded-sm">
              {w.logo_url ? (
                <Image
                  src={getOptimizedImageUrl(w.logo_url, 240, 240)}
                  alt={w.marca}
                  fill
                  className="object-contain p-3 "
                  sizes="120px"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center font-serif text-lg text-white/70">{w.marca}</span>
              )}
            </div>
            <p className="text-white text-sm font-medium">{w.marca}</p>
            {w.expresion && <p className="text-white/75 text-sm">{w.expresion}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}