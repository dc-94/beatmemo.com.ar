// src/hooks/useFilaDeslizable.ts
// Fila que se desliza con el dedo (scroll nativo) y también con flechas.
// La usan la vitrina de platos del home y el horario de "en construcción".
import { useCallback, useEffect, useRef, useState } from "react";

// Distancia entre el comienzo de una tarjeta y el de la siguiente (incluye el espacio).
function paso(el: HTMLElement): number {
  const [a, b] = Array.from(el.children) as HTMLElement[];
  return b ? b.offsetLeft - a.offsetLeft : (a?.offsetWidth ?? 0);
}

export function useFilaDeslizable<T extends HTMLElement>() {
  const pista = useRef<T>(null);
  const [estado, setEstado] = useState({ indice: 0, inicio: true, fin: false });

  const medir = useCallback(() => {
    const el = pista.current;
    if (!el) return;
    const inicio = el.scrollLeft < 4;
    const fin = el.scrollLeft + el.clientWidth > el.scrollWidth - 4;
    const ultimo = Math.max(0, el.children.length - 1);
    const indice = inicio ? 0 : fin ? ultimo : Math.min(ultimo, Math.round(el.scrollLeft / (paso(el) || 1)));
    // Mismo resultado = mismo objeto: así deslizar no vuelve a dibujar en cada píxel.
    setEstado((e) => (e.indice === indice && e.inicio === inicio && e.fin === fin ? e : { indice, inicio, fin }));
  }, []);

  // Mide al montar y cuando cambia el ancho (girar el celular).
  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [medir]);

  const mover = (sentido: 1 | -1) => {
    const el = pista.current;
    if (!el) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: sentido * paso(el), behavior: quieto ? "auto" : "smooth" });
  };

  return { pista, medir, mover, ...estado };
}
