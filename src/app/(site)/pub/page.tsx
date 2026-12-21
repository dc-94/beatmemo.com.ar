// src/app/(site)/pub/page.tsx
import { Metadata } from "next";
import { getSiteContent } from "@/lib/site-content";
import { getPubFacetas, getWhiskies, getEspacioFotos } from "@/lib/pub-data";
import CTALink from "@/components/shared/CTALink";
import PubHero from "@/components/heroes/PubHero";
import RevealSection from "@/components/pub/RevealSection";
import PubSubnav from "@/components/pub/PubSubnav";
import FacetaCafe from "@/components/pub/FacetaCafe";
import FacetaEjecutivo from "@/components/pub/FacetaEjecutivo";
import FacetaCocina from "@/components/pub/FacetaCocina";
import SellosCocina from "@/components/pub/SellosCocina";
import FacetaHappyHour from "@/components/pub/FacetaHappyHour";
import FacetaBarra from "@/components/pub/FacetaBarra";
import CarruselWhisky from "@/components/pub/CarruselWhisky";
import SeccionEspacio from "@/components/pub/SeccionEspacio";
import CierreCTA from "@/components/pub/CierreCTA";

export const metadata: Metadata = {
  title: "Pub y Gastronomía",
  description: "Café, cocina, happy hour, tragos de autor y una colección de whisky en un ambiente temático único.",
  openGraph: {
    title: "Pub y Gastronomía | Beatmemo",
    description: "Gastronomía de autor y los mejores cócteles en un ambiente temático único.",
    images: ["/og/pub.jpg"],
  },
};

export const revalidate = 300;

export default async function PubPage() {
  // Todas las lecturas en paralelo. publicClient → cacheable por ISR.
  const [
    hero, cCafe, cEjecutivo, cCocina, cVariedades, cSello1, cSello2, cHH, cBarra, cWhisky, cEspacio,
    facetas, whiskies, espacioFotos,
  ] = await Promise.all([
    getSiteContent("pub"),
    getSiteContent("pub_cafe"),
    getSiteContent("pub_ejecutivo"),
    getSiteContent("pub_cocina"),
    getSiteContent("pub_variedades"),
    getSiteContent("pub_sello_1"),
    getSiteContent("pub_sello_2"),
    getSiteContent("pub_hh"),
    getSiteContent("pub_barra"),
    getSiteContent("pub_whisky"),
    getSiteContent("pub_espacio"),
    getPubFacetas(),
    getWhiskies(),
    getEspacioFotos(),
  ]);

  // Qué secciones existen, para armar la subnav dinámicamente (solo las que tienen contenido).
  const secciones = [
    espacioFotos.length > 0 && { id: "espacio", label: "El espacio" },
    (facetas.cafe?.length ?? 0) > 0 && { id: "cafe", label: "Café" },
    (facetas.ejecutivo?.length ?? 0) > 0 && { id: "ejecutivo", label: "Mediodía" },
    (facetas.cocina?.length ?? 0) > 0 && { id: "cocina", label: "Cocina" },
    { id: "happyhour", label: "Happy hour" },
    (facetas.barra_autor?.length ?? 0) > 0 && { id: "barra", label: "Barra" },
    whiskies.length > 0 && { id: "whisky", label: "Whisky" },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#2C2924] scroll-smooth">
      <PubHero c={hero} />

      <PubSubnav secciones={secciones} />

      {/* El orden narra un día: mañana → noche */}
      <RevealSection>
        <SeccionEspacio contenido={cEspacio} fotos={espacioFotos} />
      </RevealSection>
      <RevealSection>
        <FacetaCafe contenido={cCafe} items={facetas.cafe ?? []} />
      </RevealSection>
      <RevealSection>
        <FacetaEjecutivo contenido={cEjecutivo} items={facetas.ejecutivo ?? []} />
      </RevealSection>
      <RevealSection>
        <FacetaCocina contenido={cCocina} contenidoVariedad={cVariedades} items={facetas.cocina ?? []} variedades={facetas.variedad ?? []} />
      </RevealSection>
      <RevealSection>
        <SellosCocina sello1={cSello1} sello2={cSello2} />
      </RevealSection>
      <RevealSection>
        <FacetaHappyHour contenido={cHH} />
      </RevealSection>

      {/* Barra de autor + whisky viven en la misma banda oscura, whisky cierra */}
      <RevealSection>
        <FacetaBarra contenido={cBarra} items={facetas.barra_autor ?? []} />
      </RevealSection>
      <RevealSection>
        <section id="whisky" className="py-16 lg:py-24 bg-[#080808] text-white scroll-mt-24">
          <div className="max-w-6xl mx-auto px-4 text-center mb-10">
            <p className="text-[#E6C987] uppercase tracking-[0.34em] text-[11px] font-bold mb-2">{cWhisky?.subtitulo || "La colección"}</p>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-3">{cWhisky?.titulo || "The Whisky Collection"}</h2>
            {cWhisky?.cuerpo && <p className="text-white/60 max-w-xl mx-auto">{cWhisky.cuerpo}</p>}
        </div>
          <CarruselWhisky whiskies={whiskies} />
          {cWhisky?.cta_mostrar && cWhisky.cta_texto && cWhisky.cta_link && (
            <div className="text-center mt-10"><CTALink href={cWhisky.cta_link} texto={cWhisky.cta_texto} /></div>
          )}
        </section>

        </RevealSection>
      <RevealSection>
        <CierreCTA />
      </RevealSection>
    </main>
  );
}