"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
} from "framer-motion";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { MuseoFoto } from "@/lib/museo-galeria";

type Tipo = "tall" | "wide" | "stack";
type Grupo = { tipo: Tipo; fotos: MuseoFoto[]; desde: number };

// Patrón del bento: intercala alta / par apiladas / panorámica / par / alta / alta.
const PATRON: Tipo[] = ["tall", "stack", "wide", "stack", "tall", "tall"];

function agrupar(fotos: MuseoFoto[]): Grupo[] {
  const grupos: Grupo[] = [];
  let i = 0;
  let p = 0;
  while (i < fotos.length) {
    const tipo = PATRON[p % PATRON.length];
    const n = tipo === "stack" ? 2 : 1;
    const slice = fotos.slice(i, i + n);
    // un "stack" con una sola foto restante se muestra como "tall"
    grupos.push({ tipo: slice.length === 1 && tipo === "stack" ? "tall" : tipo, fotos: slice, desde: i });
    i += slice.length;
    p++;
  }
  return grupos;
}

function Foto({ foto, num }: { foto: MuseoFoto; num: number }) {
  const src = foto.imagen_url ? getOptimizedImageUrl(foto.imagen_url, 1000, 1200) : "";
  return (
    <figure className="group relative h-full w-full overflow-hidden">
      {src ? (
        <Image
          src={src}
          alt={foto.alt_texto || foto.titulo}
          fill
          sizes="(max-width: 768px) 86vw, 34vw"
          className="object-cover grayscale contrast-[1.05] transition-all duration-700 group-hover:grayscale-0"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-neutral-900">
          <span className="border border-white/30 px-3 py-1.5 text-[9px] uppercase tracking-[0.3em] text-white/50">
            Foto · {foto.titulo || "pendiente"}
          </span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-black-200/92 via-brand-black-200/10 to-transparent" />
      <figcaption className="absolute bottom-0 left-0 w-full p-4 md:p-6">
        <span className="block font-serif text-[11px] tracking-[0.2em] text-[#C5A059]">
          {String(num).padStart(2, "0")}
        </span>
        <h3 className="mt-1 font-serif text-lg font-bold leading-tight text-brand-white-100 md:text-2xl">
          {foto.titulo}
        </h3>
        {foto.epoca && (
          <span className="mt-1 block text-[10px] uppercase tracking-[0.24em] text-[#E6C987]">
            {foto.epoca}
          </span>
        )}
        {foto.descripcion && (
          <p className="mt-2 max-w-[48ch] text-sm font-light leading-snug text-brand-white-300 md:mt-0 md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-all md:duration-500 md:group-hover:mt-2 md:group-hover:max-h-40 md:group-hover:opacity-100">
            {foto.descripcion}
          </p>
        )}
      </figcaption>
    </figure>
  );
}

function GrupoView({ grupo }: { grupo: Grupo }) {
  if (grupo.tipo === "stack") {
    // móvil: dos fotos grandes en fila (una por pantalla) · desktop: apiladas
    return (
      <div className="flex h-full shrink-0 flex-row gap-3 md:w-[26vw] md:flex-col md:gap-5">
        {grupo.fotos.map((f, k) => (
          <div key={f.id} className="h-full w-[86vw] md:h-auto md:w-full md:flex-1">
            <Foto foto={f} num={grupo.desde + k + 1} />
          </div>
        ))}
      </div>
    );
  }
  const ancho = grupo.tipo === "wide" ? "w-[86vw] md:w-[46vw]" : "w-[86vw] md:w-[32vw]";
  return (
    <div className={`h-full shrink-0 ${ancho}`}>
      <Foto foto={grupo.fotos[0]} num={grupo.desde + 1} />
    </div>
  );
}

export default function MuseoGaleria({ fotos }: { fotos: MuseoFoto[] }) {
  const reduce = useReducedMotion();
  const pinRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const [activa, setActiva] = useState(1);

  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const barra = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (v: number) => {
    if (fotos.length) setActiva(Math.min(fotos.length, Math.floor(v * fotos.length) + 1));
  });

  useEffect(() => {
    if (reduce) return;
    const medir = () => {
      const track = trackRef.current;
      if (!track) return;
      setTravel(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [reduce, fotos.length]);

  if (!fotos.length) return null;
  const grupos = agrupar(fotos);

  // Fallback sin movimiento (prefers-reduced-motion): grilla vertical simple
  if (reduce) {
    return (
      <section className="bg-brand-black-200 px-4 py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2">
          {fotos.map((f, i) => (
            <div key={f.id} className="h-[52vh]">
              <Foto foto={f} num={i + 1} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
  ref={pinRef}
  className="relative bg-brand-black-200"
  style={{ height: `calc(100dvh - var(--chrome-h, 80px) + ${travel}px)` }}
  aria-label="Recorrido en imágenes por la historia de los Beatles"
>
      <div className="sticky flex items-center overflow-hidden" style={{ top: "var(--chrome-h, 80px)", height: "calc(100dvh - var(--chrome-h, 80px))" }}
>
        <div className="pointer-events-none absolute left-4 right-4 top-6 z-10 flex items-center justify-between md:left-20 md:right-20 md:top-10">
          <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#C5A059]">
            El recorrido
          </span>
          <span className="font-serif text-sm text-brand-white-100">
            <b className="text-[22px] text-[#E6C987]">{String(activa).padStart(2, "0")}</b> / {String(fotos.length).padStart(2, "0")}
          </span>
        </div>

        <motion.div
          ref={trackRef}
          style={{ x, y }}
          className="flex h-[82%] gap-3 px-4 will-change-transform md:gap-5 md:px-20"
        >
          {grupos.map((g) => (
            <GrupoView key={g.fotos[0].id} grupo={g} />
          ))}
        </motion.div>

        <motion.div style={{ width: barra }} className="absolute bottom-0 left-0 z-10 h-0.5 bg-[#C5A059]" />
      </div>
    </section>
  );
}