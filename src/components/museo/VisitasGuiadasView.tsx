// src/components/museo/VisitasGuiadasView.tsx
// Día, hora y nota de la visita gratuita salen de Configuración (panel).
import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import { whatsappLink, WA_MESSAGES } from "@/lib/config";
import CalendlyVisitas from "@/components/museo/CalendlyVisitas";
import EscuelasAviso from "@/components/museo/EscuelasAviso";
import type { MuseoVisitas } from "@/lib/site-config";

function Visita({ id, titulo, children }: { id?: string; titulo: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-28 gap-4 border-t border-brand-black-300 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16 lg:py-16">
      <h2 className="font-serif text-3xl leading-tight text-gold-claro lg:text-4xl">{titulo}</h2>
      <div className="space-y-4 text-lg leading-relaxed text-brand-white-200 lg:text-xl">{children}</div>
    </section>
  );
}

export default function VisitasGuiadasView({
  visitas, whatsappNumero,
}: { visitas: MuseoVisitas; whatsappNumero: string }) {
  const { guia_gratuita: guia, escuelas } = visitas;

  return (
    <div className="min-h-screen bg-brand-black-200 pb-24 font-sans text-brand-white-100">
      <section className="relative flex min-h-[50vh] items-end lg:min-h-[65vh]">
        <Image src="/placeholders/museo.jpg" alt="Interior del museo Beatmemo" fill priority sizes="100vw" className="object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black-200 via-brand-black-200/40 to-transparent" />
        <h1 className="relative mx-auto w-full max-w-6xl px-4 pb-10 pt-24 font-serif text-4xl leading-tight text-balance lg:pb-16 lg:text-6xl">
          Visitas guiadas al museo
        </h1>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <Visita titulo="Gratuita, para todos">
          <p className="font-serif text-2xl leading-snug text-brand-white-100 lg:text-3xl">
            {guia.dia} a las {guia.hora}
          </p>
          <p>Un recorrido en grupo por la historia de la banda y las piezas del museo. Va bien con chicos y con amigos.</p>
          {guia.nota && <p>{guia.nota}</p>}
        </Visita>

        <Visita titulo="Privada, para tu grupo">
          <p>
            Para grupos cerrados, contingentes de turismo y empresas. Se puede sumar una cata o una degustación en el pub.
          </p>
          <p>
            <a
              href={whatsappLink(WA_MESSAGES.visitaGuiada, whatsappNumero)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-brand-gold px-7 py-3 text-lg font-medium text-black transition-colors hover:bg-gold-claro"
            >
              Consultar por WhatsApp
            </a>
          </p>
        </Visita>

        <Visita id="reservar" titulo="Para escuelas">
          <p>
            Un recorrido adaptado a cada grupo, sobre la música de los Beatles y lo que cambió en su época. {escuelas.idiomas_nota}
          </p>
          {escuelas.reservas_modo === "activas" && <p className="text-brand-white-100">Elegí el idioma y reservá:</p>}
        </Visita>

        {escuelas.reservas_modo === "mensaje" ? (
          <EscuelasAviso escuelas={escuelas} variant="block" />
        ) : (
          <Suspense fallback={<div className="h-[700px]" />}>
            <CalendlyVisitas />
          </Suspense>
        )}
      </div>
    </div>
  );
}
