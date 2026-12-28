// src/components/home/HeroSectionView.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Volanta from "@/components/shared/Volanta";

export interface TickerItem {
  when: string;
  text: string;
  tag?: string;
  /** El show es hoy: la fecha va en rojo. */
  hoy?: boolean;
}

// Fallback si la DB no tiene slides cargados. El editable los pisa.
const SLIDES_FALLBACK = [
  { word: "el pub", img: "/placeholders/hero/food.jpeg", alt: "Gastronomía y barra de Beatmemo" },
  { word: "los shows", img: "/placeholders/hero/show.jpeg", alt: "Show en vivo en Beatmemo" },
  { word: "nuestro museo", img: "/placeholders/hero/cultural.jpeg", alt: "Museo temático de Beatmemo" },
];

interface Slide { word: string; img: string; alt: string; }

export default function HeroSectionView({
  titulo, eyebrow, bajada, tickerItems, slides,
}: {
  titulo: string;
  eyebrow: string;
  bajada: string;
  tickerItems: TickerItem[];
  slides?: Slide[];
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  // Slides de la DB, o el fallback si no hay. Nunca vacío.
  const SLIDES = slides && slides.length > 0 ? slides : SLIDES_FALLBACK;

  // Rota el índice compartido (imagen + palabra sincronizadas) cada 3s.
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 3000);
    return () => clearInterval(t);
  }, [reduce, SLIDES.length]);

  const hasTicker = tickerItems.length > 0;

  return (
    <section className="relative w-full h-[60vh] min-h-[480px] overflow-hidden bg-brand-black-100 flex flex-col justify-end">
      <style>{`
        @keyframes bmKenburns {0%{transform:scale(1.02) translate(0,0)}100%{transform:scale(1.14) translate(-2%,-2%)}}
        @keyframes bmMarquee {from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .bm-kenburns{animation:bmKenburns 18s ease-in-out infinite alternate}
        .bm-marquee{animation:bmMarquee 34s linear infinite}
        .bm-ticker-mask:hover .bm-marquee{animation-play-state:paused}
        @media (prefers-reduced-motion: reduce){.bm-kenburns,.bm-marquee{animation:none!important}}
      `}</style>

      {SLIDES.map((s, i) => (
        <div key={s.img} className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${i === index ? "opacity-100" : "opacity-0"}`}>
          <div className="relative h-full w-full bm-kenburns">
            <Image src={s.img} alt={s.alt} fill priority={i === 0} className="object-cover opacity-70" sizes="100vw" />
          </div>
        </div>
      ))}

      <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-brand-black-100 via-brand-black-100/35 to-brand-black-100/55" />
      <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-brand-black-100/75 to-transparent" />

      <div className={`relative z-[4] w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${hasTicker ? "pb-28 lg:pb-32" : "pb-20 lg:pb-24"}`}>
        <Volanta>{eyebrow}</Volanta>
        <h1 className="font-serif text-brand-white-100 leading-[1.05] tracking-tight text-4xl sm:text-5xl lg:text-6xl max-w-[16ch] text-balance">{titulo}</h1>
        {bajada && <p className="mt-4 max-w-[46ch] font-sans text-brand-white-200 text-base lg:text-lg leading-relaxed">{bajada}</p>}
        <div className="mt-5 flex items-baseline gap-2.5">
          <span className="font-serif text-brand-white-100 text-xl lg:text-3xl">Descubrí</span>
          <span className="relative inline-flex items-center overflow-hidden h-[1.6em] leading-none text-xl lg:text-3xl">
            <AnimatePresence mode="wait">
               <motion.span
                key={SLIDES[index].word}
                initial={reduce ? { opacity: 0 } : { y: "110%", opacity: 0 }}
                animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { y: "-110%", opacity: 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 22 }}
                className="font-serif italic text-accent-gold-vibrant whitespace-nowrap"
              >
                {SLIDES[index].word}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>

      {hasTicker && (
        <div className="absolute bottom-0 left-0 right-0 z-[4] h-[44px] flex items-center border-t border-brand-white-300/20 bg-brand-black-100/70">
          <div className="bm-ticker-mask flex-1 overflow-hidden relative h-full" style={{ WebkitMaskImage: "linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)", maskImage: "linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)" }}>
            <div className="bm-marquee absolute left-0 flex items-center gap-14 h-full whitespace-nowrap">
              {[...tickerItems, ...tickerItems].map((it, i) => (
                // La segunda vuelta existe solo para que el movimiento no se corte.
                <span key={i} aria-hidden={i >= tickerItems.length} className="inline-flex items-baseline gap-3 font-sans text-base text-brand-white-100">
                  <span className={it.hoy ? "font-medium text-brand-red-300" : "text-gold-claro first-letter:uppercase inline-block"}>{it.when}</span>
                  {it.text}
                  {it.tag && <span className="text-brand-white-300">{it.tag}</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}