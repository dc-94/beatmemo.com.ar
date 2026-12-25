"use client";
// src/components/museo/MuseoGaleria.tsx
// Recorrido en fotos: la sección queda fija y, al bajar, las fotos corren de
// costado. El scroll es siempre el del navegador (no se secuestra).
//  - Móvil: una foto grande por pantalla. Escritorio: mosaico intercalado.
//  - Con "reducir movimiento" activado: la misma tira, deslizable a mano.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { FotoRecorrido } from "@/lib/museo-galeria";

type Tipo = "alta" | "ancha" | "par";
interface Grupo {
  tipo: Tipo;
  fotos: FotoRecorrido[];
  /** Posición de la primera foto del grupo en el recorrido. */
  desde: number;
}

const PATRON: Tipo[] = ["alta", "par", "ancha", "par", "alta", "alta"];

// Recorte que se le pide a Cloudinary y ancho real en pantalla, según la forma.
const FORMA: Record<Tipo, { w: number; h: number; sizes: string; ancho: string }> = {
  alta: { w: 1000, h: 1200, sizes: "(max-width: 767px) 86vw, 32vw", ancho: "w-[86vw] md:w-[32vw]" },
  ancha: { w: 1400, h: 1100, sizes: "(max-width: 767px) 86vw, 46vw", ancho: "w-[86vw] md:w-[46vw]" },
  par: { w: 1000, h: 1000, sizes: "(max-width: 767px) 86vw, 26vw", ancho: "md:w-[26vw]" },
};

function agrupar(fotos: FotoRecorrido[]): Grupo[] {
  const grupos: Grupo[] = [];
  for (let i = 0, p = 0; i < fotos.length; p++) {
    const tipo = PATRON[p % PATRON.length];
    const tanda = fotos.slice(i, i + (tipo === "par" ? 2 : 1));
    // Un "par" con una sola foto restante se muestra como alta.
    grupos.push({ tipo: tipo === "par" && tanda.length === 1 ? "alta" : tipo, fotos: tanda, desde: i });
    i += tanda.length;
  }
  return grupos;
}

const dos = (n: number) => String(n).padStart(2, "0");

// Preferencia del sistema sin diferencias entre servidor y navegador al hidratar.
const CONSULTA = "(prefers-reduced-motion: reduce)";
const suscribir = (avisar: () => void) => {
  const mq = window.matchMedia(CONSULTA);
  mq.addEventListener("change", avisar);
  return () => mq.removeEventListener("change", avisar);
};
const useSinMovimiento = () =>
  useSyncExternalStore(suscribir, () => window.matchMedia(CONSULTA).matches, () => false);

export default function MuseoGaleria({ fotos }: { fotos: FotoRecorrido[] }) {
  const sinMovimiento = useSinMovimiento();
  const seccionRef = useRef<HTMLElement>(null);
  const tiraRef = useRef<HTMLDivElement>(null);
  const [recorrido, setRecorrido] = useState(0);
  const [actual, setActual] = useState(1);

  const { scrollYProgress } = useScroll({ target: seccionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -recorrido]);
  const y = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActual(Math.min(fotos.length, Math.floor(v * fotos.length) + 1));
  });

  // Cuánto sobra de la tira fuera de pantalla = cuánto scroll dura el recorrido.
  useEffect(() => {
    const tira = tiraRef.current;
    const marco = tira?.parentElement;
    if (!tira || !marco) return;
    const medir = () => setRecorrido(Math.max(0, tira.scrollWidth - marco.clientWidth));
    const ro = new ResizeObserver(medir);
    ro.observe(tira);
    ro.observe(marco);
    return () => ro.disconnect();
  }, []);

  const largo = sinMovimiento ? 0 : recorrido;

  return (
    <section
      ref={seccionRef}
      aria-label="Recorrido en fotos por la historia de los Beatles"
      className="relative bg-brand-black-200"
      style={{ height: `calc(100svh - var(--chrome-h, 80px) + ${largo}px)` }}
    >
      <div
        className={`sticky flex flex-col overflow-y-hidden ${sinMovimiento ? "overflow-x-auto" : "overflow-x-hidden"}`}
        style={{ top: "var(--chrome-h, 80px)", height: "calc(100svh - var(--chrome-h, 80px))" }}
      >
        <div className="sticky left-0 z-10 flex shrink-0 items-end justify-between px-4 pb-6 pt-5 md:px-20 md:pt-8">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#C5A059]">El recorrido</h2>
          {!sinMovimiento && (
            <p aria-hidden="true" className="font-serif text-sm text-brand-white-100">
              <span className="text-[22px] font-bold text-[#E6C987]">{dos(actual)}</span> / {dos(fotos.length)}
            </p>
          )}
        </div>

        <motion.div
          ref={tiraRef}
          style={sinMovimiento ? undefined : { x, y }}
          className="flex min-h-0 w-max flex-1 gap-3 px-4 pb-10 will-change-transform md:gap-5 md:px-20"
        >
          {agrupar(fotos).map((g) => (
            <GrupoFotos key={g.fotos[0].id} grupo={g} />
          ))}
        </motion.div>

        {!sinMovimiento && (
          <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 bottom-0 z-10 h-0.5 origin-left bg-[#C5A059]" />
        )}
      </div>
    </section>
  );
}

function GrupoFotos({ grupo: { tipo, fotos, desde } }: { grupo: Grupo }) {
  if (tipo !== "par") {
    return (
      <div className={`h-full shrink-0 ${FORMA[tipo].ancho}`}>
        <Foto foto={fotos[0]} num={desde + 1} tipo={tipo} />
      </div>
    );
  }
  // Móvil: dos fotos grandes en fila. Escritorio: apiladas.
  return (
    <div className={`flex h-full shrink-0 gap-3 md:flex-col md:gap-5 ${FORMA.par.ancho}`}>
      {fotos.map((f, i) => (
        <div key={f.id} className="h-full w-[86vw] md:h-auto md:min-h-0 md:w-full md:flex-1">
          <Foto foto={f} num={desde + i + 1} tipo="par" />
        </div>
      ))}
    </div>
  );
}

function Foto({ foto, num, tipo }: { foto: FotoRecorrido; num: number; tipo: Tipo }) {
  const { w, h, sizes } = FORMA[tipo];
  return (
    <figure className="group relative h-full w-full overflow-hidden bg-brand-black-100">
      <Image
        src={getOptimizedImageUrl(foto.imagen_url, w, h)}
        alt={foto.alt_texto || foto.titulo}
        fill
        sizes={sizes}
        className="object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-black-200 via-brand-black-200/20 to-transparent" />
      {/* pb-20 en móvil: el botón flotante de WhatsApp no tapa el texto. */}
      <figcaption className="absolute inset-x-0 bottom-0 p-4 pb-20 md:p-6">
        <span aria-hidden="true" className="block font-serif text-[11px] tracking-[0.2em] text-[#C5A059]">{dos(num)}</span>
        <h3 className="mt-1 font-serif text-xl font-bold leading-tight text-brand-white-100 md:text-2xl">{foto.titulo}</h3>
        {foto.epoca && <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-[#E6C987]">{foto.epoca}</p>}
        {/* Con mouse aparece al pasar por encima; en pantallas táctiles está siempre. */}
        {foto.descripcion && (
          <p className="mt-2 max-w-[48ch] text-sm leading-snug text-brand-white-300 md:pointer-fine:mt-0 md:pointer-fine:max-h-0 md:pointer-fine:overflow-hidden md:pointer-fine:opacity-0 md:pointer-fine:transition-all md:pointer-fine:duration-500 md:pointer-fine:group-hover:mt-2 md:pointer-fine:group-hover:max-h-40 md:pointer-fine:group-hover:opacity-100">
            {foto.descripcion}
          </p>
        )}
      </figcaption>
    </figure>
  );
}
