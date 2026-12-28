// src/components/eventos/EventoCard.tsx
// Card de evento para la grilla. Lee el tema del ciclo (estilo_tema) vía getTema.
// Clickeable: abre la modal expandida. El botón Reservar NO va acá (solo en la
// modal) — la grilla invita a explorar, la modal convierte.
"use client";

import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTema } from "@/lib/evento-tema";
import type { PublicEvent } from "@/lib/shows-data";
import { esHoy, nombreEvento, textoEntrada, tieneTitulo } from "@/lib/evento-texto";
import { fechaEvento } from "@/utils/date";

interface Props {
  evento: PublicEvent;
  estiloTema: string | null;
  superficie?: "dark" | "light";
  onClick: () => void;
}

export default function EventoCard({ evento, estiloTema, superficie = "dark", onClick }: Props) {
  const tema = getTema(estiloTema, superficie);
  const hoy = esHoy(evento.fecha);
  const dark = superficie === "dark";
  const conTitulo = tieneTitulo(evento);

  const fechaObj = fechaEvento(evento.fecha, evento.hora);
  const diaStr = fechaObj.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", timeZone: "America/Argentina/Buenos_Aires" });
  const horaStr = fechaObj.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Argentina/Buenos_Aires" });

  return (
    <button
      onClick={onClick}
      className={`text-left ${tema.fondo} border rounded-none overflow-hidden group w-full h-full flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${dark ? "border-white/10" : "border-black/15"}`}
    >
      {/* Franja: primer hijo, sin nada que la despegue del borde */}
      {tema.segmentos ? (
        <div className="h-1 w-full flex shrink-0">
          {tema.segmentos.map((c, i) => <span key={i} className="flex-1" style={{ backgroundColor: c }} />)}
        </div>
      ) : (
        <div className="h-1 w-full shrink-0" style={{ backgroundColor: tema.flagbarColor }} />
      )}

      <div className="relative aspect-[5/4] bg-neutral-900 overflow-hidden">
        {evento.url_imagen && (
          <Image
            src={getOptimizedImageUrl(evento.url_imagen, 600, 480)}
            alt=""
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        )}
        {hoy && (
          <span className="absolute top-3 left-3 bg-brand-red-100 px-2.5 py-0.5 text-base font-medium text-white">Hoy</span>
        )}
      </div>

      {/* Cuerpo */}
      <div className="p-5 flex flex-col flex-1">
        <p className={`text-base first-letter:uppercase ${dark ? "text-neutral-300" : "text-neutral-600"}`}>
          {diaStr}, {horaStr} h
        </p>
        <h3 className={`mt-1 font-serif text-xl leading-snug text-pretty ${conTitulo ? (dark ? "text-white" : "text-neutral-900") : tema.ciclo}`}>
          {nombreEvento(evento)}
        </h3>
        {conTitulo && evento.ciclos?.nombre && <p className={`mt-1 text-base ${tema.ciclo}`}>{evento.ciclos.nombre}</p>}

        {evento.descripcion && (
          <p className={`mt-3 text-base leading-relaxed line-clamp-2 ${dark ? "text-neutral-400" : "text-neutral-600"}`}>{evento.descripcion}</p>
        )}
        <p className={`mt-auto pt-4 text-lg ${dark ? "text-white" : "text-neutral-900"}`}>{textoEntrada(evento)}</p>
      </div>
    </button>
  );
}
