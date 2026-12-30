// src/app/(site)/nosotros/page.tsx
import Image from "next/image";
import { getCulturalEvents } from "@/lib/shows-data";
import { getSiteConfig } from "@/lib/site-config";
import { getSiteContent } from "@/lib/site-content";
import Capitulos, { CLAVES_CAPITULOS } from "@/components/nosotros/Capitulos";
import CulturalGrid from "@/components/eventos/CulturalGrid";
import { metadataPagina } from "@/lib/metadata";
import { exigirSitioAbierto } from "@/lib/construccion";

// Los eventos se filtran por "desde hoy": sin esto la página queda fija desde el
// último deploy y sigue mostrando eventos que ya pasaron. Igual que la agenda.
export const revalidate = 600;

export const metadata = metadataPagina({
  ruta: "/nosotros",
  titulo: "Nosotros",
  descripcion:
    "Beatmemo es un núcleo de intercambio cultural en Rosario, declarado sitio de interés. Gastronomía, idiomas y el amor por The Beatles.",
  imagen: "/og/nosotros.jpg",
  social: { descripcion: "Un núcleo cultural declarado sitio de interés en Rosario." },
});

export default async function NosotrosPage() {
  await exigirSitioAbierto();

  const [result, config, capitulos] = await Promise.all([
    getCulturalEvents(),
    getSiteConfig(),
    Promise.all(CLAVES_CAPITULOS.map((clave) => getSiteContent(clave))),
  ]);
  const eventos = result.ok ? result.data : [];

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-brand-black-100 font-sans pb-24">
      <section className="relative flex min-h-[50vh] w-full items-end lg:min-h-[60vh]">
        <Image src="/placeholders/show.JPG" alt="Un guitarrista en el escenario de Beatmemo" fill className="object-cover" priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black-100/85 via-brand-black-100/30 to-brand-black-100/20" />
        <h1 className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-24 font-serif text-5xl leading-tight text-brand-white-100 lg:pb-16 lg:text-7xl">
          Cultura viva
        </h1>
      </section>

      <Capitulos contenidos={capitulos} />

      <section className="mx-auto max-w-7xl px-4">
        <h2 className="border-t border-brand-black-100/20 pt-8 font-serif text-3xl lg:text-5xl">
          Próximos eventos culturales
        </h2>
        <p className="mb-8 mt-4 max-w-3xl text-lg leading-relaxed text-[#3A3A3A] lg:mb-12 lg:mt-6 lg:text-xl">
          Acá se viene a escuchar música, pero también a practicar idiomas, a hablar de discos y a comer algo con gente
          nueva. La Municipalidad de Rosario nos declaró sitio de interés, y todos los meses hay encuentros abiertos para
          sumarse.
        </p>
        <CulturalGrid eventos={eventos} whatsappNumero={config.whatsapp_numero} />
      </section>
    </div>
  );
}