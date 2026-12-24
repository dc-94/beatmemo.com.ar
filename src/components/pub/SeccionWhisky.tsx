// Colección de whisky: textos editables + carrusel de etiquetas.
// Componente propio (antes vivía inline en pub/page.tsx) para que el espejo
// del editor renderice exactamente lo mismo que el sitio.
import CTALink from "@/components/shared/CTALink";
import CarruselWhisky from "./CarruselWhisky";
import type { Whisky } from "@/lib/pub-data";
import type { SiteContent } from "@/lib/site-content";

export default function SeccionWhisky({ contenido, whiskies }: { contenido: SiteContent | null; whiskies: Whisky[] }) {
  // Sin etiquetas no hay sección (igual que la subnav, que ya la ocultaba).
  if (whiskies.length === 0) return null;

  return (
    <section id="whisky" className="py-16 lg:py-24 bg-[#080808] text-white scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 text-center mb-10">
        <p className="text-[#E6C987] uppercase tracking-[0.34em] text-[11px] font-bold mb-2">{contenido?.subtitulo || "La colección"}</p>
        <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-3">{contenido?.titulo || "The Whisky Collection"}</h2>
        {contenido?.cuerpo && <p className="text-white/60 max-w-xl mx-auto">{contenido.cuerpo}</p>}
      </div>
      <CarruselWhisky whiskies={whiskies} />
      {contenido?.cta_mostrar && contenido.cta_texto && contenido.cta_link && (
        <div className="text-center mt-10"><CTALink href={contenido.cta_link} texto={contenido.cta_texto} /></div>
      )}
    </section>
  );
}
