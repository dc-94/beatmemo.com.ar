// src/app/rooftop/page.tsx  (Server Component)
import { getSiteConfig, rooftopBannerVisible } from "@/lib/site-config";
import { getRooftop } from "@/lib/rooftop-publico";
import RooftopBanner from "@/components/rooftop/RooftopBanner";
import RooftopNav from "@/components/rooftop/RooftopNav";
import RooftopHero from "@/components/rooftop/RooftopHero";
import TiposEvento from "@/components/rooftop/TiposEvento";
import Servicios from "@/components/rooftop/Servicios";
import Descubri from "@/components/rooftop/Descubri";
import Cotizador from "@/components/rooftop/Cotizador";
import RooftopFooter from "@/components/rooftop/RooftopFooter";
import CotizaModal from "@/components/rooftop/CotizaModal";

// Guardar en el panel la actualiza al instante. Esto cubre el otro caso: si se
// armó con la base caída, a los 10 minutos se vuelve a armar sola.
export const revalidate = 600;

export default async function RooftopPage() {
  const [config, contenido] = await Promise.all([getSiteConfig(), getRooftop()]);
  const bannerOn = rooftopBannerVisible(config);
  return (
    <>
      {bannerOn && <RooftopBanner mensaje={config.rooftop_banner_mensaje!} link={config.rooftop_banner_link ?? undefined} />}
      <RooftopNav bannerOn={bannerOn} />
      <RooftopHero {...contenido.portada} />
      <TiposEvento tipos={contenido.tipos} />
      <Servicios {...contenido.servicios} />
      <Descubri {...contenido.descubri} />
      <Cotizador marcas={contenido.marcas} />
      <RooftopFooter />
      <CotizaModal />
    </>
  );
}
