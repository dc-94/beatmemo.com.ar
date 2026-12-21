// src/components/home/HeroSection.tsx
import { getSiteContent } from "@/lib/site-content";
import { getUpcomingShows } from "@/lib/shows-data";
import { getSiteConfig } from "@/lib/site-config";
import { publicClient } from "@/lib/supabase/public";
import { isPromoVigente, type PromoData } from "@/lib/promo-helpers";
import type { ComponentProps } from "react";
import HeroSectionView, { type TickerItem } from "./HeroSectionView";

function hoyAr(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
}

// fecha/hora ya son wall-clock AR: NO reconvertir zona. Formateo literal.
function formatWhen(fecha: string, hora: string, hoy: string): string {
  const hh = (hora ?? "").slice(0, 5);
  if (fecha === hoy) return `Hoy · ${hh}`;
  const dia = new Date(`${fecha}T12:00:00Z`).toLocaleDateString("es-AR", {
    weekday: "short", day: "numeric", timeZone: "America/Argentina/Buenos_Aires",
  });
  return `${dia} · ${hh}`;
}

// Arma las props del hero con datos publicados. La usa también el espejo
// del editor (/admin/preview), así el preview y el sitio no divergen.
export async function getHeroProps(): Promise<ComponentProps<typeof HeroSectionView>> {
  const [c, showsRes, config, promosRes] = await Promise.all([
    getSiteContent("home_hero"),
    getUpcomingShows(),
    getSiteConfig(),
    publicClient
      .from("promociones")
      .select("tipo,titulo,descripcion,entidad,imagen_url,logo_url,alt_texto,dias_semana,fecha_desde,fecha_hasta,activo")
      .eq("is_deleted", false)
      .eq("activo", true),
  ]);

  const hoy = hoyAr();
  const items: TickerItem[] = [];

  // Slides desde la DB. Si están vacíos (o mal), el View usa su fallback.
  const slides = (c?.slides ?? [])
    .filter((s) => s?.imagen && s?.palabra)
    .map((s) => ({ word: s.palabra, img: s.imagen, alt: s.palabra }));

  // Shows reales. LIVE TODAY el de hoy; el resto, LIVE.
  if (showsRes.ok && showsRes.data.length > 0) {
    const s = showsRes.data[0];
    items.push({
      when: formatWhen(s.fecha, s.hora, hoy),
      text: s.titulo,
      tag: s.ciclos?.nombre ?? undefined,
      live: s.fecha === hoy ? "today" : "soon",
    });
  }

  // Guía gratuita (siempre presente → el ticker nunca queda vacío, sin mock).
  const g = config.museo_visitas.guia_gratuita;
  items.push({ when: `${g.dia} ${g.hora} hs`, text: "Free Tour del Museo", tag: "Entrada libre" });

  // Promos vigentes hoy (misma regla que el resto del sitio).
  const promos = (promosRes.data as PromoData[] | null) ?? [];
  for (const p of promos) {
    if (isPromoVigente(p)) items.push({ when: p.entidad ?? "Beneficio", text: p.titulo });
  }
    return {
    titulo: c?.titulo ?? "El lugar Beatle en Rosario.",
    eyebrow: c?.subtitulo ?? "Rosario · Bv. Oroño 107 bis",
    bajada: c?.cuerpo ?? "Museo, pub y escenario. Un homenaje a The Beatles en el corazón de Rosario.",
    tickerItems: items,
    slides,
  };
}

export default async function HeroSection() {
  return <HeroSectionView {...await getHeroProps()} />;
}