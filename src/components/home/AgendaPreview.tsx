// src/components/home/AgendaPreview.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { getOptimizedImageUrl } from "@/lib/utils";
import { whatsappLink, WA_MESSAGES } from "@/lib/config";
import EventoModal from "@/components/eventos/EventoModal";
import type { PublicEvent } from "@/lib/shows-data";
import { getTema, temaDeEvento } from "@/lib/evento-tema";
import { nombreEvento, textoEntrada, tieneTitulo } from "@/lib/evento-texto";
import { fechaEvento } from "@/utils/date";

const TZ = "America/Argentina/Buenos_Aires";

export type EventoConHoy = PublicEvent & { esHoy: boolean };

const temaDe = (ev: PublicEvent) => temaDeEvento(ev.tipo, ev.ciclos?.estilo_tema);
const parte = (ev: PublicEvent, o: Intl.DateTimeFormatOptions) =>
  fechaEvento(ev.fecha, ev.hora).toLocaleString("es-AR", { ...o, timeZone: TZ });
const horaDe = (ev: PublicEvent) => parte(ev, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export default function AgendaPreview({
  shows, whatsappNumero,
}: { shows: EventoConHoy[]; whatsappNumero: string }) {
  const [expandido, setExpandido] = useState(0);
  const [abierto, setAbierto] = useState<EventoConHoy | null>(null);

  if (!shows || shows.length === 0) return null;

  return (
    <section className="bg-brand-black-100 py-16 sm:py-20 lg:py-28 overflow-hidden w-full">
      <h2 className="lg:max-w-[95vw] mx-auto px-4 mb-8 lg:mb-12 font-serif text-brand-white-100 text-4xl lg:text-7xl tracking-tight">
        Próximos eventos
      </h2>

      {/* Escritorio: acordeón horizontal */}
      <div className="hidden lg:flex w-full max-w-[95vw] mx-auto h-[60vh] min-h-[420px] gap-2 px-4">
        {shows.map((show, i) => (
          <TarjetaEscritorio
            key={show.id}
            show={show}
            expandida={expandido === i}
            whatsappNumero={whatsappNumero}
            onExpandir={() => setExpandido(i)}
            onAbrir={() => setAbierto(show)}
          />
        ))}
      </div>

      {/* Celular: acordeón vertical */}
      <div className="lg:hidden flex flex-col mx-4 border-b border-brand-black-300 sm:mx-auto sm:max-w-xl">
        {shows.map((show, i) => (
          <FilaCelular
            key={show.id}
            show={show}
            abierta={expandido === i}
            whatsappNumero={whatsappNumero}
            onExpandir={() => setExpandido(i)}
            onAbrir={() => setAbierto(show)}
          />
        ))}
      </div>

      <div className="lg:max-w-[95vw] mx-auto mt-10 px-4">
        <Link
          href="/agenda"
          className="toque inline-block font-sans text-lg text-brand-white-100 border-b-2 border-brand-red-100 pb-1 hover:border-brand-white-100 transition-colors"
        >
          Ver la agenda completa
        </Link>
      </div>

      <EventoModal
        evento={abierto}
        estiloTema={abierto ? temaDe(abierto) : null}
        superficie="dark"
        whatsappNumero={whatsappNumero}
        onClose={() => setAbierto(null)}
      />
    </section>
  );
}

interface ItemProps {
  show: EventoConHoy;
  whatsappNumero: string;
  onExpandir: () => void;
  onAbrir: () => void;
}

function Reservar({ show, whatsappNumero }: { show: EventoConHoy; whatsappNumero: string }) {
  const nombre = nombreEvento(show);
  return (
    <a
      href={whatsappLink(WA_MESSAGES.reservaShow(nombre, show.fecha), whatsappNumero)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Reservar para ${nombre} por WhatsApp`}
      className="relative z-10 bg-brand-red-100 text-brand-white-100 px-6 py-2.5 font-sans font-medium text-base hover:bg-[#A3182B] transition-colors"
    >
      Reservar
    </a>
  );
}

function TarjetaEscritorio({
  show, expandida, whatsappNumero, onExpandir, onAbrir,
}: ItemProps & { expandida: boolean }) {
  const tema = getTema(temaDe(show), "dark");
  const fecha = parte(show, { day: "numeric", month: expandida ? "long" : "short" });

  return (
    <motion.article
      onMouseEnter={onExpandir}
      animate={{ flexGrow: expandida ? 4.2 : 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-full min-w-[112px] flex-1 basis-0 overflow-hidden bg-brand-black-200"
    >
      <Image
        src={getOptimizedImageUrl(show.url_imagen)}
        alt=""
        fill
        sizes="(max-width: 1024px) 80vw, 40vw"
        className={`object-cover transition-all duration-500 ${expandida ? "opacity-70" : "opacity-40 grayscale"}`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/55" />

      <p className="absolute top-6 left-6 right-6 font-sans text-lg text-brand-white-100">
        {show.esHoy ? <strong className="font-medium bg-brand-red-100 px-2.5 py-1">Hoy</strong> : fecha}
        {expandida && <span className="ml-3">{horaDe(show)} h</span>}
      </p>

      <div className="absolute inset-0 flex flex-col justify-end p-6">
        {/* El botón cubre toda la tarjeta: se abre con el mouse, el dedo o el teclado. */}
        <h3 className={`font-serif text-brand-white-100 leading-tight ${expandida ? "text-4xl" : "text-lg line-clamp-4 break-words hyphens-auto"}`}>
          <button
            type="button"
            onClick={onAbrir}
            onFocus={onExpandir}
            className="text-left after:absolute after:inset-0 focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-brand-gold"
          >
            {nombreEvento(show)}
          </button>
        </h3>

        {expandida && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex items-end justify-between gap-6 border-t border-brand-white-300/30 pt-4"
          >
            <div className="font-sans text-lg leading-snug">
              {tieneTitulo(show) && show.ciclos?.nombre && <p className={tema.ciclo}>{show.ciclos.nombre}</p>}
              <p className="text-brand-white-100">{textoEntrada(show)}</p>
            </div>
            <Reservar show={show} whatsappNumero={whatsappNumero} />
          </motion.div>
        )}
      </div>
    </motion.article>
  );
}

function FilaCelular({
  show, abierta, whatsappNumero, onExpandir, onAbrir,
}: ItemProps & { abierta: boolean }) {
  const tema = getTema(temaDe(show), "dark");
  const ciclo = tieneTitulo(show) ? show.ciclos?.nombre : null;

  return (
    <article className="border-t border-brand-black-300">
      <h3>
        <button
          type="button"
          onClick={abierta ? onAbrir : onExpandir}
          aria-expanded={abierta}
          className="w-full grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-4 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          <span className="font-sans text-sm text-brand-white-300">
            <span className="block font-serif text-3xl leading-none text-brand-white-100">{parte(show, { day: "numeric" })}</span>
            <span className="mt-1.5 block">
              {show.esHoy ? <strong className="font-medium text-brand-red-300">Hoy</strong> : parte(show, { weekday: "short" })}
            </span>
          </span>
          <span>
            <span className="block font-serif text-lg leading-snug text-brand-white-100 line-clamp-2">{nombreEvento(show)}</span>
            <span className="mt-1 block font-sans text-sm text-brand-white-300">
              {horaDe(show)} h{ciclo && <span className={tema.ciclo}>, {ciclo}</span>}
            </span>
          </span>
        </button>
      </h3>

      {abierta && (
        <div className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-4 pb-5">
          <div className="col-start-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-sans text-base text-brand-white-100">
              {textoEntrada(show)}
              <button type="button" onClick={onAbrir} className="toque block py-1 text-sm text-brand-white-300 underline underline-offset-4">
                Más detalles
              </button>
            </p>
            <Reservar show={show} whatsappNumero={whatsappNumero} />
          </div>
        </div>
      )}
    </article>
  );
}
