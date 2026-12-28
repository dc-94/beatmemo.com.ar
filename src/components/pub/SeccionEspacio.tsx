// src/components/pub/SeccionEspacio.tsx
// Nuestro espacio: galería de fotos del bar con epígrafes.
import EspacioCarrusel from "./EspacioCarrusel";
import type { EspacioFoto } from "@/lib/pub-data";
import Volanta from "@/components/shared/Volanta";
import type { SiteContent } from "@/lib/site-content";

export default function SeccionEspacio({ contenido, fotos }: { contenido: SiteContent | null; fotos: EspacioFoto[] }) {
  if (fotos.length === 0) return null;

  return (
    <section id="espacio" className="py-16 lg:py-24 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-10">
          <Volanta fondo="claro">{contenido?.subtitulo}</Volanta>
          <h2 className="font-serif text-3xl lg:text-4xl text-[#2C2924]">
            {contenido?.titulo || "Nuestro espacio"}
          </h2>
          {contenido?.cuerpo && <p className="text-[#5C5852] max-w-xl mx-auto mt-3">{contenido.cuerpo}</p>}
        </div>

        {/* Galería: scroll horizontal continuo, 2 filas, tamaños variados */}
        <EspacioCarrusel fotos={fotos} />
      </div>
    </section>
  );
}
