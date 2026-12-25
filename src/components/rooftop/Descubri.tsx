// src/components/rooftop/Descubri.tsx
// Galería del espacio. La grilla se arma sola según la forma de cada foto y
// rellena los huecos (grid-flow-dense). Sin fotos cargadas, no aparece.
import Image from "next/image";
import RevealSection from "@/components/pub/RevealSection";
import { formaFoto, type FormaFoto } from "@/lib/rooftop-registro";
import type { ContenidoRooftop } from "@/lib/rooftop-vista";

const LUGAR: Record<FormaFoto, { clase: string; sizes: string }> = {
  apaisada: { clase: "col-span-2", sizes: "(min-width:768px) 50vw, 100vw" },
  vertical: { clase: "row-span-2", sizes: "(min-width:768px) 25vw, 50vw" },
  cuadrada: { clase: "", sizes: "(min-width:768px) 25vw, 50vw" },
};

export default function Descubri({ subtitulo, titulo, fotos }: ContenidoRooftop["descubri"]) {
  if (fotos.length === 0) return null;

  return (
    <section id="descubri" className="bg-[#141211] py-14 sm:py-20 lg:py-28">
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10">
        <RevealSection>
          {subtitulo && <p className="font-extrabold text-[0.72rem] tracking-[0.26em] uppercase text-[#9d9588] mb-2">{subtitulo}</p>}
          <h2 className="font-extrabold text-[clamp(1.9rem,5.5vw,3.1rem)] tracking-tight uppercase leading-[0.95] text-white">{titulo}</h2>
        </RevealSection>

        <ul className="mt-7 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 auto-rows-[clamp(130px,38vw,220px)] md:auto-rows-[clamp(150px,18vw,230px)] grid-flow-row-dense">
          {fotos.map((f) => {
            const { clase, sizes } = LUGAR[formaFoto(f.ancho, f.alto)];
            return (
              <li key={f.id} className={`group relative overflow-hidden rounded-sm bg-white/5 ${clase}`}>
                <Image
                  src={f.imagen_url}
                  alt={f.subtitulo || "El espacio del rooftop"}
                  fill
                  sizes={sizes}
                  className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                {f.subtitulo && (
                  <p aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 text-sm font-medium text-white">
                    {f.subtitulo}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
