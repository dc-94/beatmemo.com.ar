"use client";
// src/components/construccion/HorarioSemana.tsx
// El horario de hoy y, deslizando, el de los otros días. El deslizamiento es el
// nativo del navegador; las flechas solo lo empujan un día.
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { diaComercialAR, type DiaHorario } from "@/lib/horarios";

export default function HorarioSemana({ semana, hoyInicial }: { semana: DiaHorario[]; hoyInicial: number }) {
  // La página queda en caché: el día se vuelve a calcular en el navegador para
  // que quien entra después de medianoche no vea el de ayer.
  const [hoy, setHoy] = useState(hoyInicial);
  const [borde, setBorde] = useState({ inicio: true, fin: false });
  const pista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const actualizar = () => setHoy(diaComercialAR());
    actualizar();
    document.addEventListener("visibilitychange", actualizar);
    return () => document.removeEventListener("visibilitychange", actualizar);
  }, []);

  const medirBordes = () => {
    const el = pista.current;
    if (!el) return;
    setBorde({ inicio: el.scrollLeft < 4, fin: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
  };

  const mover = (sentido: 1 | -1) => {
    const el = pista.current;
    const paso = (el?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: sentido * paso, behavior: quieto ? "auto" : "smooth" });
  };

  const dias = semana.map((_, i) => semana[(hoy + i) % 7]);
  const flecha =
    "grid size-11 place-items-center text-brand-white-100 transition-colors duration-300 hover:text-brand-gold disabled:text-brand-black-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold";

  return (
    <section aria-label="Horarios" className="mt-8 lg:mt-10">
      <ol
        ref={pista}
        onScroll={medirBordes}
        tabIndex={0}
        aria-label="Horario de cada día, desde hoy"
        className="-mr-4 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mr-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        {dias.map(({ dia, horario }, i) => (
          <li key={dia} className="min-w-[62%] shrink-0 snap-start whitespace-nowrap pr-6 last:min-w-full sm:min-w-[40%]">
            <span className={`block font-sans text-base ${i === 0 ? "font-bold text-brand-white-100" : "text-brand-white-300 first-letter:uppercase"}`}>
              {i === 0 ? `Hoy, ${dia}` : dia}
            </span>
            <span className={`mt-1 block font-serif text-2xl leading-snug lg:text-3xl ${i === 0 ? "text-brand-white-100" : "text-brand-white-300"}`}>
              {horario ?? "Cerrado"}
            </span>
          </li>
        ))}
      </ol>

      <div className="-ml-3 mt-3 flex">
        <button type="button" onClick={() => mover(-1)} disabled={borde.inicio} aria-label="Día anterior" className={flecha}>
          <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => mover(1)} disabled={borde.fin} aria-label="Día siguiente" className={flecha}>
          <ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
