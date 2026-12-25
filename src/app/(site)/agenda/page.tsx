// src/app/(site)/agenda/page.tsx
import { Suspense } from "react";
import type { Metadata } from "next";
import FullAgendaWrapper from "@/components/agenda/FullAgendaWrapper";
import AgendaScrollHint from "@/components/agenda/AgendaScrollHint";
import BrandSpinner from "@/components/ui/BrandSpinner";
import { getSiteContent } from "@/lib/site-content";
import { getShowsByView } from "@/lib/shows-data";
import { metadataPagina } from "@/lib/metadata";
import { mesAR } from "@/utils/date";
import AgendaHero from "@/components/heroes/AgendaHero";
import AgendaTabs from "@/components/agenda/AgendaTabs";

export const revalidate = 600;

interface Props {
  searchParams: Promise<{ view?: string; mes?: string; year?: string }>;
}

type Vista = "past" | "current" | "next";
const vistaValida = (v?: string): Vista => (v === "past" || v === "next" ? v : "current");

// Cada pestaña muestra shows distintos, así que cada una tiene su dirección propia
// para Google. Cualquier otra combinación escrita a mano en la URL apunta a
// /agenda: si no, habría miles de páginas casi iguales.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { view, mes, year } = await searchParams;
  const vista = vistaValida(view);
  const imagen = "/og/agenda.jpg";

  if (vista === "past") {
    return metadataPagina({
      ruta: "/agenda?view=past",
      titulo: "Shows anteriores",
      descripcion: "Los shows y eventos culturales que ya pasaron por Beatmemo, el pub temático de The Beatles en Rosario.",
      imagen,
    });
  }

  // Cuando el mes empieza, este link viejo pasa a apuntar solo a /agenda.
  const proximo = mesAR(1);
  if (vista === "next" && Number(mes) === proximo.mes && Number(year) === proximo.anio) {
    return metadataPagina({
      ruta: `/agenda?view=next&mes=${proximo.mes}&year=${proximo.anio}`,
      titulo: `Shows de ${proximo.nombre} ${proximo.anio}`,
      descripcion: `Shows en vivo y eventos culturales de ${proximo.nombre} de ${proximo.anio} en Beatmemo, Rosario.`,
      imagen,
    });
  }

  return metadataPagina({
    ruta: "/agenda",
    titulo: "Agenda de Shows",
    descripcion:
      "Cartelera de shows en vivo, música y eventos culturales en Beatmemo Rosario. Consultá la programación del mes.",
    imagen,
    social: { descripcion: "Shows en vivo y eventos culturales en el pub temático de Rosario." },
  });
}

export default async function AgendaPage({ searchParams }: Props) {
  const params = await searchParams;
  const view = vistaValida(params.view);
  const proximoMes = mesAR(1);

  const [contenido, nextResult] = await Promise.all([
    getSiteContent("agenda"),
    getShowsByView("next", String(proximoMes.anio), String(proximoMes.mes)),
  ]);
  const hayProximos = nextResult.ok && nextResult.data.length > 0;

  return (
    <main className="min-h-screen bg-brand-black-200 text-brand-white-100 font-sans pb-32">
      {/* Sección Hero */}
      <AgendaHero c={contenido} />
      {/* Tabs sin estilo de botón */}
      <AgendaTabs view={view} proximoMes={proximoMes} hayProximos={hayProximos} />

      {/* Contenido */}
      <section className="max-w-7xl mx-auto px-4 min-h-[40vh]">
        <Suspense fallback={<BrandSpinner />}>
          <FullAgendaWrapper view={view} year={params.year} mes={params.mes} />
        </Suspense>
      </section>

      {/* Desplazamiento sutil al entrar, para asomar la primera fila */}
      <AgendaScrollHint />
    </main>
  );
}
