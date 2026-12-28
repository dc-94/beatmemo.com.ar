// src/components/pub/FacetaHappyHour.tsx
// Happy hour: foto al lado del texto. Sin foto cargada, queda solo el texto.
import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import Volanta from "@/components/shared/Volanta";
import type { SiteContent } from "@/lib/site-content";
import CTALink from "@/components/shared/CTALink";

// Qué entra en el happy hour. Fijo (sale de la carta), no editable por ahora.
// Fallback si la clave no tiene lista cargada.
const COBERTURA_FALLBACK = ["Cerveza tirada", "Copa de vino", "Aperitivos", "Gin tonic", "Clásicos", "De autor", "Whisky"];

/** "Cerveza tirada, copa de vino y whisky" */
const enLista = (items: string[]) => {
  const t = items.map((x, i) => (i === 0 ? x : x.charAt(0).toLowerCase() + x.slice(1)));
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} y ${t[t.length - 1]}` : (t[0] ?? "");
};

export default function FacetaHappyHour({ contenido }: { contenido: SiteContent | null }) {
  const cobertura = contenido?.lista && contenido.lista.length > 0 ? contenido.lista : COBERTURA_FALLBACK;

  return (
    <section id="happyhour" className="py-16 lg:py-24 bg-[#0C0C0C] text-white scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {contenido?.imagen_url && (
          <div className="relative aspect-[4/3] bg-white/5 overflow-hidden">
            <Image src={getOptimizedImageUrl(contenido.imagen_url, 640, 480)} alt={contenido.alt_texto || "Barra en happy hour"} fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          </div>
        )}

        <div>
          <Volanta>{contenido?.subtitulo || "Todos los días, 18:30 a 21"}</Volanta>
          <h2 className="font-serif text-4xl lg:text-5xl text-white leading-tight mb-5">
            {contenido?.titulo || "Casi toda la barra, más barata"}
          </h2>
          {contenido?.cuerpo && <p className="text-white/75 leading-relaxed mb-6 max-w-md">{contenido.cuerpo}</p>}

          <p className="max-w-md text-lg leading-relaxed text-gold-claro">{enLista(cobertura)}.</p>
          {contenido?.cta_mostrar && contenido.cta_texto && contenido.cta_link && (
            <div className="mt-6"><CTALink href={contenido.cta_link} texto={contenido.cta_texto} /></div>
          )}
        </div>
      </div>
    </section>
  );
}
