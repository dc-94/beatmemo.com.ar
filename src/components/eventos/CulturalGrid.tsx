// src/components/eventos/CulturalGrid.tsx
// Eventos culturales de /nosotros, sobre fondo claro.
"use client";

import { useState } from "react";
import EventoCard from "@/components/eventos/EventoCard";
import EventoModal from "@/components/eventos/EventoModal";
import type { PublicEvent } from "@/lib/shows-data";
import { temaDeEvento } from "@/lib/evento-tema";
import { whatsappLink } from "@/lib/config";

const temaDe = (ev: PublicEvent) => temaDeEvento(ev.tipo, ev.ciclos?.estilo_tema);

export default function CulturalGrid({ eventos, whatsappNumero }: { eventos: PublicEvent[]; whatsappNumero: string }) {
  const [abierto, setAbierto] = useState<PublicEvent | null>(null);

  if (eventos.length === 0) {
    return (
      <p className="max-w-xl text-lg text-[#5C5852]">
        Todavía no hay fechas publicadas.{" "}
        <a
          href={whatsappLink("Hola! Quiero saber cuándo son los próximos encuentros culturales.", whatsappNumero)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-black-100 underline underline-offset-4"
        >
          Preguntanos por WhatsApp
        </a>
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {eventos.map((ev) => (
          <EventoCard key={ev.id} evento={ev} estiloTema={temaDe(ev)} superficie="light" onClick={() => setAbierto(ev)} />
        ))}
      </div>

      <EventoModal
        evento={abierto}
        estiloTema={abierto ? temaDe(abierto) : null}
        superficie="light"
        whatsappNumero={whatsappNumero}
        onClose={() => setAbierto(null)}
      />
    </>
  );
}
