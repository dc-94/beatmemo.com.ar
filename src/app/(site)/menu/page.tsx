// src/app/(site)/menu/page.tsx
// Entrada WEB del visor de cartas. La lógica vive en MenuView.
import { metadataPagina } from "@/lib/metadata";
import { exigirSitioAbierto } from "@/lib/construccion";
import MenuView from "@/components/menu/MenuView";

export const metadata = metadataPagina({
  ruta: "/menu",
  titulo: "Carta Digital",
  descripcion:
    "Nuestras cartas: cocina, barra, happy hour y whisky collection.",
  imagen: "/og/pub.jpg",
});

// Sin `revalidate`: searchParams fuerza render dinámico igual, y declarar
// un cache que no existe es peor que no declararlo.

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  // En construcción, los links viejos a la carta llevan a la versión del QR.
  await exigirSitioAbierto(tipo ? `/qr?${new URLSearchParams({ tipo })}` : "/qr");

  return <MenuView tipo={tipo} isQr={false} />;
}