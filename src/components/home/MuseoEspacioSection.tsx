// src/components/home/MuseoEspacioSection.tsx
"use client";

import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Volanta from "@/components/shared/Volanta";
import EscuelasAviso from "@/components/museo/EscuelasAviso";
import { GOOGLE_REVIEW_URL } from "@/lib/config";
import EspacioCarrusel from "@/components/pub/EspacioCarrusel";
import type { SiteContent } from "@/lib/site-content";
import type { MuseoVisitas } from "@/lib/site-config";

interface Foto { id: string; imagen_url: string; titulo: string | null; epigrafe: string | null; es_museo?: boolean; }

export default function MuseoEspacioSection({
  contenido, fotos, museoVisitas,
}: {
  contenido: SiteContent | null;
  fotos: Foto[];
  museoVisitas: MuseoVisitas;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });
  const g = museoVisitas.guia_gratuita;

  return (
    <section ref={ref} className="w-full bg-[#F5F1EA] text-[#1A1A1A] py-16 sm:py-20 lg:py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12 lg:gap-16">

        {/* 1 · INTRO: el bar es el museo + números */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}
          className="max-w-3xl">
          <Volanta fondo="claro">{contenido?.subtitulo}</Volanta>
          <h2 className="font-serif text-4xl lg:text-6xl leading-tight mb-5">
            {contenido?.titulo ?? "El bar es el museo"}
          </h2>
          <p className="text-lg text-[#5C5852] leading-relaxed lg:text-xl">
            {contenido?.cuerpo ??
              "Acá no hay una línea entre comer y recorrer la historia: la colección está en cada rincón, también al lado de tu mesa. Venís a comer algo y terminás mirando los cuadros."}
          </p>
          <p className="mt-4 text-lg text-[#5C5852] leading-relaxed lg:text-xl">
            Llevamos 13 años de historia, y hoy hay a la vista un tercio de la colección privada.
          </p>
        </motion.div>

        {/* 2 · BENTO ÚNICO: bar + museo mezclados (el título dice de dónde es) */}
        <EspacioCarrusel fotos={fotos} />

        {/* 3 · Visitas y reseñas */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="bg-brand-black-100 p-8 lg:p-12">
            <h3 className="font-serif text-2xl lg:text-4xl text-brand-white-100">Recorrelo con una visita guiada</h3>
            <p className="mt-3 text-lg text-brand-white-200">
              {g?.dia && g?.hora && <>{g.dia} a las {g.hora}, gratis. </>}
              También hay visitas privadas y para escuelas.
            </p>
            <Link href="/museo/visitas-guiadas"
              className="mt-8 inline-block bg-brand-gold px-7 py-3.5 text-lg font-medium text-black transition-colors hover:bg-gold-claro">
              Ver las visitas guiadas
            </Link>
            {museoVisitas.escuelas.reservas_modo === "mensaje" && (
              <div className="mt-5"><EscuelasAviso escuelas={museoVisitas.escuelas} variant="inline" /></div>
            )}
          </div>

          {/* Reseñas, al estilo de Google. Puntaje y cantidad cargados a mano: revisarlos cada tanto. */}
          <div className="bg-white border border-black/10 rounded-sm p-8 lg:p-10 flex flex-col justify-center items-center text-center">
            <h3 className="font-serif text-2xl lg:text-3xl text-[#202124] mb-3">¿Ya viviste Beatmemo?</h3>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[#202124] font-bold text-3xl leading-none">4,4</span>
              <span className="flex text-[#FBBC05] text-xl leading-none" role="img" aria-label="4,4 de 5 estrellas">★★★★<span className="text-[#FBBC05]/40">★</span></span>
            </div>
            <span className="text-[#5F6368] text-sm mb-6">8.424 reseñas en Google</span>
            <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 bg-[#1A73E8] text-white px-7 py-3 rounded-full font-bold text-sm hover:bg-[#1765cc] transition-colors">
              Dejanos tu reseña
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}