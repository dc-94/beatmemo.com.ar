// src/components/layout/MarcaPie.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useInView, type Variants } from "framer-motion";

const MARCA = Array.from("BEATMEMO");

const contenedor: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const letra: Variants = {
  hidden: { y: "100%", opacity: 0 },
  visible: { y: "0%", opacity: 1, transition: { type: "spring", damping: 20, stiffness: 100 } },
};

/**
 * BEATMEMO de borde a borde, subiendo letra por letra. La letra es la del
 * sistema (San Francisco en Apple, Roboto en Android) y cada una tiene otro
 * ancho: se mide una vez y el tamaño queda en cqw, que ya sigue a la pantalla.
 */
export default function MarcaPie() {
  const cajaRef = useRef<HTMLDivElement>(null);
  const palabraRef = useRef<HTMLDivElement>(null);
  // Se mira la palabra y no todo el pie: en el celular el pie es más alto que la
  // pantalla y la animación terminaba antes de verse.
  const visible = useInView(cajaRef, { once: false, amount: 0.4 });
  const [ajuste, setAjuste] = useState({ fontSize: "16cqw", marginLeft: "0em" });

  useEffect(() => {
    const palabra = palabraRef.current;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!palabra || !ctx) return;
    const estilo = getComputedStyle(palabra);
    const cuerpo = parseFloat(estilo.fontSize);
    ctx.font = `${estilo.fontWeight} ${cuerpo}px ${estilo.fontFamily}`;

    // El aire que trae cada letra a los costados no cuenta: lo que toca el borde es el trazo.
    const primera = ctx.measureText(MARCA[0]);
    const ultima = ctx.measureText(MARCA[MARCA.length - 1]);
    const aireIzq = -primera.actualBoundingBoxLeft;
    const aireDer = ultima.width - ultima.actualBoundingBoxRight + (parseFloat(estilo.letterSpacing) || 0);
    const trazo = palabra.getBoundingClientRect().width - aireIzq - aireDer;
    if (!(trazo > 0)) return;
    setAjuste({ fontSize: `${(100 * cuerpo) / trazo}cqw`, marginLeft: `${-aireIzq / cuerpo}em` });
  }, []);

  return (
    <div ref={cajaRef} aria-hidden="true" className="absolute inset-x-0 bottom-0 z-0 @container overflow-hidden pb-4 md:pb-8 pointer-events-none select-none text-brand-gold">
      <MotionConfig reducedMotion="user">
        {/* Letra puesta acá y no con font-serif, que en globals.css es la fina de los títulos. */}
        <motion.div
          ref={palabraRef}
          className="flex w-max leading-[0.8] tracking-tighter"
          style={{
            ...ajuste,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontWeight: 700,
          }}
          variants={contenedor}
          initial="hidden"
          animate={visible ? "visible" : "hidden"}
        >
          {MARCA.map((l, i) => (
            <motion.span key={i} variants={letra}>{l}</motion.span>
          ))}
        </motion.div>
      </MotionConfig>
    </div>
  );
}
