// src/components/eventos/EventoModal.tsx
// Card expandida en modal. Muestra todo el detalle + botón Reservar (WhatsApp).
// Se adapta a superficie (dark/light) igual que EventoCard.
"use client";

import Image from "next/image";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTema, type Superficie } from "@/lib/evento-tema";
import { useDrawerA11y } from "@/hooks/useDrawerA11y";
import type { PublicEvent } from "@/lib/shows-data";
import { useEffect } from "react";
import { X } from "lucide-react";
import { whatsappLink } from "@/lib/config";
import { esHoy, nombreEvento, textoEntrada, tieneTitulo } from "@/lib/evento-texto";
import { fechaEvento, hoyAR } from "@/utils/date";

interface Props {
  evento: PublicEvent | null;
  estiloTema: string | null;
  superficie?: Superficie;
  whatsappNumero: string;
  onClose: () => void;
}

export default function EventoModal({ evento, estiloTema, superficie = "dark", whatsappNumero, onClose }: Props) {
  // El hook va ANTES de cualquier return condicional (regla de hooks).
  const modalRef = useDrawerA11y(!!evento, onClose);

  // Bloquea el scroll del fondo mientras la modal está abierta.
  useEffect(() => {
    if (!evento) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = original; };
  }, [evento]);


  if (!evento) return null;

  const tema = getTema(estiloTema, superficie);
  const dark = superficie === "dark";
  const esShow = evento.tipo === "SHOW";
  const hoy = esHoy(evento.fecha);
  const nombre = nombreEvento(evento);
  const conTitulo = tieneTitulo(evento);
  const yaPaso = evento.fecha < hoyAR();

  const fechaObj = fechaEvento(evento.fecha, evento.hora);
  const fechaLarga = fechaObj.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Argentina/Buenos_Aires" });
  const horaStr = fechaObj.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" , hour12: false, timeZone: "America/Argentina/Buenos_Aires" });

  // Mensaje de WhatsApp con nombre + fecha del evento.
  const mensaje = `Hola! Quiero reservar para "${nombre}" el ${fechaLarga}.`;
  const waLink = whatsappLink(mensaje, whatsappNumero);

  const fondoModal = dark ? "bg-[#161616]" : "bg-white";
  const textoPrincipal = dark ? "text-white" : "text-neutral-900";
  const textoSec = dark ? "text-neutral-300" : "text-neutral-600";
  const listaIntegrantes = evento.integrantes
    ? evento.integrantes.split(",").map((i) => i.trim()).filter(Boolean)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={nombre}
        onClick={(e) => e.stopPropagation()}
        className={`${fondoModal} border-t-[3px] ${tema.bordeModal} max-w-4xl w-full max-h-[90vh] flex flex-col relative overflow-hidden`}
      >
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3 right-3 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors"
        >
          <X size={18} aria-hidden="true" />
        </button>
        <div className="flex-1 overflow-y-auto md:overflow-hidden flex flex-col md:flex-row min-h-0">

        {/* ── IMAGEN: lateral izquierda en desktop, arriba en móvil ── */}
        <div className="relative w-full md:w-[45%] aspect-video md:aspect-auto md:min-h-[440px] shrink-0 bg-neutral-900">
          {evento.url_imagen && (
            <Image src={getOptimizedImageUrl(evento.url_imagen, 600, 800)} alt="" fill className="object-cover" sizes="(max-width:768px) 100vw, 45vw" />
          )}
          {hoy && (
            <span className="absolute top-4 left-4 bg-brand-red-100 px-3 py-1 text-lg font-medium text-white">Hoy</span>
          )}
        </div>

        {/* ── COLUMNA DE CONTENIDO: scroll arriba + footer fijo abajo ── */}
        <div className="flex flex-col min-h-0 flex-1">
          {/* Zona scrolleable */}
          <div className="p-6 lg:p-7 md:overflow-y-auto md:flex-1">
            <div className="mb-5 md:pr-8">
              <p className={`text-lg first-letter:uppercase ${textoSec}`}>
                {fechaLarga}, {horaStr}&nbsp;h
              </p>
              <h2 className={`mt-2 font-serif text-2xl leading-tight text-pretty lg:text-3xl ${conTitulo ? textoPrincipal : tema.ciclo}`}>
                {nombre}
              </h2>
              {conTitulo && evento.ciclos?.nombre && <p className={`mt-2 text-lg ${tema.ciclo}`}>{evento.ciclos.nombre}</p>}
            </div>

            {evento.descripcion && (
              <p className={`${textoSec} text-lg leading-relaxed mb-5`}>{evento.descripcion}</p>
            )}

            {esShow && listaIntegrantes.length > 0 && (
              <div className={`border-t pt-4 ${dark ? "border-white/15" : "border-black/15"}`}>
                <h3 className={`text-base ${textoSec}`}>Integrantes</h3>
                <ul className={`mt-1 text-lg ${textoPrincipal}`}>
                  {listaIntegrantes.map((integrante) => <li key={integrante}>{integrante}</li>)}
                </ul>
              </div>
            )}
          </div>

          {/* Footer fijo */}
          {!yaPaso && (
            <div className={`shrink-0 flex items-center justify-between gap-4 px-6 lg:px-7 py-4 border-t ${dark ? "border-white/10 bg-[#161616]" : "border-black/10 bg-white"}`}>
              <p className={`text-xl ${textoPrincipal}`}>{textoEntrada(evento)}</p>
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                className="bg-brand-gold hover:bg-gold-claro text-black font-medium text-lg px-8 py-3 transition-colors whitespace-nowrap">
                Reservar
              </a>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
