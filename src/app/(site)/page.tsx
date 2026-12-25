// src/app/(site)/page.tsx
import { Suspense } from "react";
import HeroSection from "@/components/home/HeroSection";
import AgendaWrapper from "@/components/home/AgendaWrapper";
import BrandSpinner from "@/components/ui/BrandSpinner";
import PromoSection from "@/components/home/PromoSection";
import SellosAccesibilidad from "@/components/shared/SellosAccesibilidad";
import Pub from "@/components/home/Pub";
import MuseoEspacioWrapper from "@/components/home/MuseoEspacioWrapper";
import RooftopSection from "@/components/home/RooftopSection";
import { metadataPagina } from "@/lib/metadata";
import ScrollCue from "@/components/home/ScrollCue";
import EnConstruccion from "@/components/construccion/EnConstruccion";
import { getSiteConfig } from "@/lib/site-config";


export const revalidate = 600;
export const metadata = metadataPagina({
  ruta: "/",
  titulo: "Museo y Pub Temático en Rosario",
  descripcion:
    "El punto de encuentro de los fans de The Beatles en Rosario. Disfrutá de nuestra gastronomía, shows en vivo y el museo temático más importante de la ciudad.",
  imagen: "/og/home.jpg",
  social: { titulo: "Beatmemo | Museo y Pub Temático", descripcion: "El punto de encuentro de los fans de The Beatles en Rosario." },
});

export default async function HomePage() {
  const { en_construccion, whatsapp_numero, horarios } = await getSiteConfig();
  if (en_construccion) return <EnConstruccion whatsappNumero={whatsapp_numero} horarios={horarios} />;

  return (
    <div className="flex flex-col min-h-screen bg-brand-black-100 pb-32">
      <HeroSection />
      <div className="-mt-10 lg:-mt-20">
        <ScrollCue />
      </div>      
      <div className="-mt-2 lg:-mt-20">
        <SellosAccesibilidad variant="strip" />
        <ScrollCue />
      </div>
      <div className="flex flex-col">
        <Suspense fallback={<BrandSpinner />}>
          <AgendaWrapper />
        </Suspense>
             <Pub />
      <MuseoEspacioWrapper />
      <RooftopSection />
      <Suspense fallback={<BrandSpinner />}>
        <PromoSection />
      </Suspense>
      </div>
    </div>
  );
}