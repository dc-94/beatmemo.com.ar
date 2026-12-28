"use client";
// src/components/home/VitrinaPlatos.tsx
// Celular y tablet: un plato por vez, con el siguiente asomando. No avanza solo.
// Computadora: la grilla de 4 de siempre, sin flechas.
import { useEffect, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useFilaDeslizable } from "@/hooks/useFilaDeslizable";

const FLECHA =
  "grid size-12 place-items-center rounded-full border border-brand-black-100/35 text-brand-black-100 transition-opacity disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold";

/** Cada hijo tiene que ser un <li>. */
export default function VitrinaPlatos({ total, children }: { total: number; children: ReactNode }) {
  const { pista, medir, mover, indice, inicio, fin } = useFilaDeslizable<HTMLUListElement>();
  const aLaVista = useInView(pista, { once: true, amount: 0.6 });

  // Una sola vez, al llegar: la fila se corre apenas y vuelve, para mostrar que se desliza.
  useEffect(() => {
    const el = pista.current;
    if (!aLaVista || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const espera = setTimeout(() => {
      if (el.scrollLeft > 0 || el.scrollWidth <= el.clientWidth + 4) return;
      for (const tarjeta of el.children) {
        tarjeta.animate(
          [{ transform: "none" }, { transform: "translateX(-44px)" }, { transform: "none" }],
          { duration: 1100, easing: "cubic-bezier(.22,1,.36,1)" }
        );
      }
    }, 700);
    return () => clearTimeout(espera);
  }, [aLaVista, pista]);

  return (
    <div role="group" aria-label="Más platos destacados">
      <ul
        ref={pista}
        onScroll={medir}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0"
      >
        {children}
      </ul>

      {/* Flechas a la izquierda: a la derecha las taparía el botón flotante de Reservar. */}
      {!(inicio && fin) && (
        <div className="mt-5 flex items-center justify-between lg:hidden">
          <div className="flex gap-2">
            <button type="button" onClick={() => mover(-1)} disabled={inicio} aria-label="Plato anterior" className={FLECHA}>
              <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => mover(1)} disabled={fin} aria-label="Plato siguiente" className={FLECHA}>
              <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <p className="font-sans text-base tabular-nums text-[#5C5852] sm:hidden">
            {indice + 1} de {total}
          </p>
        </div>
      )}
    </div>
  );
}
