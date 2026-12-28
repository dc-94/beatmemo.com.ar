// src/components/pub/PubSubnav.tsx
// Subnav pegajosa de /pub. Client: scroll suave a los anclas y resaltado
// de la sección activa según el scroll.
"use client";

import { useEffect, useRef, useState } from "react";

export default function PubSubnav({ secciones }: { secciones: { id: string; label: string }[] }) {
  const [activa, setActiva] = useState<string>("");
  const fila = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiva(e.target.id); });
      },
      { rootMargin: "-40% 0px -55% 0px" } // activa cuando la sección está cerca del centro
    );
    secciones.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [secciones]);

  // En el celular no entran todas: la activa se centra sola en la fila.
  // scrollTo y no scrollIntoView, que también movería la página.
  useEffect(() => {
    const el = fila.current;
    const link = el?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!el || !link) return;
    el.scrollTo({ left: link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [activa]);

  if (secciones.length === 0) return null;

  return (
  <nav className="sticky z-40 bg-[#FAF7F2]/95 backdrop-blur border-y border-[#D1CCC0]/50" style={{ top: "var(--chrome-h, 80px)" }}>
      <div ref={fila} className="relative max-w-6xl mx-auto px-4 flex gap-6 md:py-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center">
        {secciones.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={activa === s.id ? "true" : undefined}
            className={`flex min-h-11 min-w-11 shrink-0 items-center justify-center text-base whitespace-nowrap border-b-2 md:min-h-0 md:py-1 transition-colors ${
              activa === s.id ? "text-[#2C2924] border-gold-oscuro" : "text-[#5C5852] border-transparent hover:text-[#2C2924]"
            }`}
          >
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}