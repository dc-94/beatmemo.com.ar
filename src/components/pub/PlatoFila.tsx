// src/components/pub/PlatoFila.tsx
// Plato de Café y Mediodía. En el celular es una fila (foto chica, texto al lado)
// para que entren los tres en una pantalla. Desde 640 px, foto arriba.
import Image from "next/image";
import AtributoBadges from "@/components/pub/AtributoBadges";
import type { PubItem } from "@/lib/pub-data";
import { getOptimizedImageUrl } from "@/lib/utils";

export default function PlatoFila({ item, fondo }: { item: PubItem; fondo: "claro" | "oscuro" }) {
  const oscuro = fondo === "oscuro";
  return (
    <article className="flex gap-4 sm:block">
      <div className={`relative aspect-square w-28 shrink-0 self-start overflow-hidden sm:mb-3 sm:aspect-[16/9] sm:w-full ${oscuro ? "bg-white/5" : "bg-[#F2EDE5]"}`}>
        {item.url_imagen && (
          <Image src={getOptimizedImageUrl(item.url_imagen, 480, 270)} alt={item.nombre} fill className="object-cover" sizes="(max-width:640px) 200px, 33vw" />
        )}
      </div>
      <div className="min-w-0 self-center">
        <h3 className="font-serif text-lg leading-snug">{item.nombre}</h3>
        {item.descripcion && (
          <p className={`mt-1 text-base leading-snug sm:leading-relaxed ${oscuro ? "text-white/75" : "text-[#5C5852]"}`}>{item.descripcion}</p>
        )}
        <AtributoBadges item={item} variant={oscuro ? "dark" : "light"} max={3} />
      </div>
    </article>
  );
}
