// src/components/pub/FacetaCafe.tsx
// Café y meriendas: hasta 3 platos.
import CTALink from "@/components/shared/CTALink";
import type { PubItem } from "@/lib/pub-data";
import Volanta from "@/components/shared/Volanta";
import type { SiteContent } from "@/lib/site-content";
import PlatoFila from "@/components/pub/PlatoFila";

export default function FacetaCafe({ contenido, items }: { contenido: SiteContent | null; items: PubItem[] }) {
  if (items.length === 0) return null; // faceta vacía → no se renderiza

  return (
    <section id="cafe" className="py-16 text-[#2C2924] lg:py-24 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4">
        <div className="max-w-xl mb-10">
          <Volanta fondo="claro">{contenido?.subtitulo || "De 9 a 19 hs"}</Volanta>
          <h2 className="font-serif text-3xl lg:text-4xl text-[#2C2924]">
            {contenido?.titulo || "La mañana larga"}
          </h2>
          {contenido?.cuerpo && <p className="text-[#5C5852] leading-relaxed mt-3">{contenido.cuerpo}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {items.slice(0, 3).map((item) => (
            <PlatoFila key={item.id} item={item} fondo="claro" />
          ))}
        </div>

        {contenido?.cta_mostrar && contenido.cta_texto && contenido.cta_link && (
          <div className="mt-8"><CTALink href={contenido.cta_link} texto={contenido.cta_texto} /></div>
        )}
      </div>
    </section>
  );
}
