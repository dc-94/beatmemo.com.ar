// src/components/pub/FacetaEjecutivo.tsx
// Menú ejecutivo: banda oscura.
import CTALink from "@/components/shared/CTALink";
import type { PubItem } from "@/lib/pub-data";
import Volanta from "@/components/shared/Volanta";
import type { SiteContent } from "@/lib/site-content";
import PlatoFila from "@/components/pub/PlatoFila";

export default function FacetaEjecutivo({ contenido, items }: { contenido: SiteContent | null; items: PubItem[] }) {
  if (items.length === 0) return null;

  return (
    <section id="ejecutivo" className="py-16 lg:py-24 bg-[#0C0C0C] text-white scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <Volanta>{contenido?.subtitulo || "Lunes a viernes, 12 a 15:30"}</Volanta>
        <h2 className="font-serif text-3xl lg:text-4xl mb-4">
          {contenido?.titulo || "Sugerencias de mediodía"}
        </h2>
        {contenido?.cuerpo && <p className="text-white/75 max-w-lg mx-auto mb-8">{contenido.cuerpo}</p>}

        <p className="mb-12 text-lg text-gold-claro lg:text-xl">Incluye entrada, principal, bebida y postre o café.</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          {items.slice(0, 3).map((item) => (
            <PlatoFila key={item.id} item={item} fondo="oscuro" />
          ))}
        </div>

        {contenido?.cta_mostrar && contenido.cta_texto && contenido.cta_link && (
          <div className="mt-10"><CTALink href={contenido.cta_link} texto={contenido.cta_texto} /></div>
        )}
      </div>
    </section>
  );
}
