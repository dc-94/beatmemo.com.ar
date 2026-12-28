// src/components/eventos/EventoCardCompact.tsx
"use client";

import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTema } from "@/lib/evento-tema";
import type { PublicEvent } from "@/lib/shows-data";
import { esHoy, nombreEvento, tieneTitulo } from "@/lib/evento-texto";
import { fechaEvento } from "@/utils/date";

export default function EventoCardCompact({
  evento, estiloTema, superficie = "dark", onClick,
}: {
  evento: PublicEvent;
  estiloTema: string | null;
  superficie?: "dark" | "light";
  onClick: () => void;
}) {
  const tema = getTema(estiloTema, superficie);
  const dark = superficie === "dark";
  const hoy = esHoy(evento.fecha);
  const f = fechaEvento(evento.fecha, evento.hora);
  const dia = f.toLocaleDateString("es-AR", { day: "numeric", timeZone: "America/Argentina/Buenos_Aires" });
  const diaSem = f.toLocaleDateString("es-AR", { weekday: "short", timeZone: "America/Argentina/Buenos_Aires" });
  const hora = f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Argentina/Buenos_Aires" });
  return (
    <button onClick={onClick} className="group text-left w-full flex flex-col bg-brand-black-200 border border-brand-black-300 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold">
      <div className="relative w-full aspect-[5/4] overflow-hidden bg-neutral-900">
        {evento.url_imagen && (
          <Image
            src={getOptimizedImageUrl(evento.url_imagen, 500, 400)}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="50vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <p className="absolute top-2 left-2 bg-brand-black-100/90 px-2.5 py-1.5 text-center text-sm leading-tight text-brand-white-200">
          <span className="block text-2xl leading-none text-brand-white-100">{dia}</span>
          {hoy ? <strong className="font-medium text-brand-red-300">Hoy</strong> : diaSem}
        </p>
      </div>

      <div className="p-3">
        <p className={`font-serif text-base leading-snug line-clamp-3 ${dark ? "text-brand-white-100" : "text-brand-black-100"}`}>
          {nombreEvento(evento)}
        </p>
        <p className="mt-1.5 text-sm leading-snug text-brand-white-300">
          {hora} h{tieneTitulo(evento) && evento.ciclos?.nombre && <span className={tema.ciclo}>, {evento.ciclos.nombre}</span>}
        </p>
      </div>
    </button>
  );
}
