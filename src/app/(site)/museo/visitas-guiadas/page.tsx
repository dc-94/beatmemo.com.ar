// src/app/(site)/museo/visitas-guiadas/page.tsx
import { metadataPagina } from "@/lib/metadata";
import { exigirSitioAbierto } from "@/lib/construccion";
import { getSiteConfig } from "@/lib/site-config";
import VisitasGuiadasView from "@/components/museo/VisitasGuiadasView";

export const metadata = metadataPagina({
  ruta: "/museo/visitas-guiadas",
  titulo: "Visitas Guiadas",
  descripcion:
    "Visitas guiadas al museo Beatmemo: una gratuita todas las semanas y recorridos para instituciones educativas en español e inglés.",
  imagen: "/og/visitas.jpg",
  social: { descripcion: "Elegí cómo recorrer nuestro museo." },
});

export const revalidate = 300;

export default async function VisitasGuiadasPage() {
  await exigirSitioAbierto();

  const config = await getSiteConfig();
  return <VisitasGuiadasView visitas={config.museo_visitas} whatsappNumero={config.whatsapp_numero} />;
}