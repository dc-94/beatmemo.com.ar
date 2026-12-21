// src/app/agenda/page.tsx
import { Suspense } from "react";
import  { Metadata } from "next";
import FullAgendaWrapper from "@/components/agenda/FullAgendaWrapper";
import AgendaScrollHint from "@/components/agenda/AgendaScrollHint";
import BrandSpinner from "@/components/ui/BrandSpinner";
import { getSiteContent } from "@/lib/site-content";
import { getShowsByView } from "@/lib/shows-data";
import AgendaHero from "@/components/heroes/AgendaHero";
import AgendaTabs from "@/components/agenda/AgendaTabs";

export const metadata: Metadata = {
  title: "Agenda de Shows",
  description: "Cartelera de shows en vivo, música y eventos culturales en Beatmemo Rosario. Consultá la programación del mes.",
  openGraph: {
    title: "Agenda de Shows | Beatmemo",
    description: "Shows en vivo y eventos culturales en el pub temático de Rosario.",
    images: ["/og/agenda.jpg"],
  },
};

export const revalidate = 600;

export default async function AgendaPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ view?: string, mes?: string, year?: string }> 
}) {
  const params = await searchParams;
  const view = params.view || 'current';
  const contenido = await getSiteContent("agenda");
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const nextMonthName = nextMonth.toLocaleString('es-ES', { month: 'long' });

const nextResult = await getShowsByView("next", String(nextMonth.getFullYear()), String(nextMonth.getMonth() + 1));
const hayProximos = nextResult.ok && nextResult.data.length > 0;


  return (
    <main className="min-h-screen bg-brand-black-200 text-brand-white-100 font-sans pb-32">
      {/* Sección Hero */}
      <AgendaHero c={contenido} />
{/* Tabs sin estilo de botón */}
      <AgendaTabs view={view} nextMonth={nextMonth} hayProximos={hayProximos} />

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