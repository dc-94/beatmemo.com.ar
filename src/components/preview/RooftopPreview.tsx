// src/components/preview/RooftopPreview.tsx
// Vista en vivo del Rooftop: los MISMOS componentes que /rooftop, con lo que se
// está editando encima de lo publicado. Muestra la sección de la pestaña abierta.
import RooftopBanner from "@/components/rooftop/RooftopBanner";
import RooftopNav from "@/components/rooftop/RooftopNav";
import RooftopHero from "@/components/rooftop/RooftopHero";
import TiposEvento from "@/components/rooftop/TiposEvento";
import Servicios from "@/components/rooftop/Servicios";
import Descubri from "@/components/rooftop/Descubri";
import Cotizador from "@/components/rooftop/Cotizador";
import { completarRooftop, type ContenidoRooftop } from "@/lib/rooftop-vista";
import type { RooftopDraft } from "@/lib/preview/protocol";

export default function RooftopPreview({ publicado, draft }: { publicado: ContenidoRooftop; draft: RooftopDraft | null }) {
  if (!draft) return <p className="p-10 text-center text-sm text-[#6d685f]">Cargando…</p>;
  const { textos: t, items } = draft;

  switch (draft.seccion) {
    case "portada": {
      const { portada } = completarRooftop({ ...publicado, portada: { ...publicado.portada, ...t } });
      return <RooftopHero {...portada} />;
    }
    case "tipos": {
      const tipos = items.map((i) => ({ id: i.id, titulo_strong: i.titulo_strong ?? "", titulo_light: i.titulo_light ?? "", descripcion: i.descripcion ?? "", imagenes: i.imagenes ?? [] }));
      return <TiposEvento tipos={completarRooftop({ ...publicado, tipos }).tipos} />;
    }
    case "servicios": {
      const servicios = {
        ...publicado.servicios, ...t,
        items: items.map((i) => ({ id: i.id, texto: i.texto ?? "", detalle: i.detalle ?? "" })),
      };
      return <Servicios {...completarRooftop({ ...publicado, servicios }).servicios} />;
    }
    case "descubri": {
      const fotos = items.flatMap((i) => (i.imagen_url ? [{ id: i.id, imagen_url: i.imagen_url, subtitulo: i.subtitulo ?? "", ancho: i.ancho ?? 1, alto: i.alto ?? 1 }] : []));
      if (fotos.length === 0) return <SinContenido que="una foto visible" />;
      return <Descubri {...publicado.descubri} {...t} fotos={fotos} />;
    }
    case "marcas": {
      const marcas = items.flatMap((i) => (i.logo_url ? [{ id: i.id, logo_url: i.logo_url, nombre: i.nombre ?? "" }] : []));
      return <Cotizador marcas={marcas} />;
    }
    case "aviso": {
      const mensaje = t.rooftop_banner_activo ? t.rooftop_banner_mensaje?.trim() : "";
      return (
        <>
          {mensaje && <RooftopBanner mensaje={mensaje} link={t.rooftop_banner_link || undefined} />}
          <RooftopNav bannerOn={!!mensaje} />
          <RooftopHero {...publicado.portada} />
        </>
      );
    }
  }
}

function SinContenido({ que }: { que: string }) {
  return <p className="p-10 text-center text-sm text-[#6d685f]">Esta sección aparece en el sitio cuando haya {que}.</p>;
}
