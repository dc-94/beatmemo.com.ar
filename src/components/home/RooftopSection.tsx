// src/components/home/RooftopSection.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useEffect } from "react";
import { whatsappLink } from "@/lib/config";
import { ROOFTOP_CONTACT, ROOFTOP_WHATSAPP } from "@/lib/rooftop-data";

const IMAGES = [
  "/placeholders/rooftop/1.jpeg",
  "/placeholders/rooftop/2.jpeg",
  "/placeholders/rooftop/3.jpeg",
  "/placeholders/rooftop/4.jpeg",
  "/placeholders/rooftop/5.jpeg",
  "/placeholders/rooftop/6.jpeg",
];

const LINK = "toque border-b-2 border-[#111111]/30 pb-1 text-lg transition-colors hover:border-[#111111]";

export default function RooftopSection() {
  const trackRef = useRef<HTMLDivElement>(null);

  // Avance lento. Se frena con el mouse encima o al tocar, y retoma desde donde quedó.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pausado = false;
    let raf = 0;
    let last = 0;
    let pos = 0; // con decimales: scrollLeft redondea y a baja velocidad no avanzaría
    const VELOCIDAD = 30; // px por segundo

    const step = (now: number) => {
      const dt = last === 0 ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      if (pausado || dt === 0) {
        pos = track.scrollLeft;
      } else if (track.scrollWidth > track.clientWidth) {
        pos += VELOCIDAD * dt;
        const mitad = track.scrollWidth / 2;
        if (pos >= mitad) pos -= mitad;
        track.scrollLeft = pos;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const pausar = () => { pausado = true; };
    const seguir = () => { pausado = false; };
    track.addEventListener("pointerenter", pausar);
    track.addEventListener("pointerdown", pausar);
    track.addEventListener("pointerleave", seguir);

    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("pointerenter", pausar);
      track.removeEventListener("pointerdown", pausar);
      track.removeEventListener("pointerleave", seguir);
    };
  }, []);

  return (
    <section className="bg-[#FAF8F4] text-[#111111] py-16 sm:py-20 lg:py-28 overflow-hidden" aria-labelledby="rooftop-home">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Image
          src="/brand/logo_ROOFTOP.svg"
          alt="Beatmemo Rooftop"
          width={250}
          height={84}
          className="h-10 lg:h-16 w-auto"
        />
        <div className="mt-8 grid gap-6 lg:mt-12 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <h2 id="rooftop-home" className="font-serif text-4xl lg:text-6xl leading-[1.05] tracking-tight text-balance">
            Un salón con terraza que se adapta a tus ideas
          </h2>
          <p className="text-lg lg:text-xl leading-relaxed text-[#111111]/75">
            Encuentros corporativos o artísticos, festejos familiares, presentaciones especiales y cenas privadas.
          </p>
        </div>
      </div>

      <div
        ref={trackRef}
        style={{ scrollBehavior: "auto" }}
        className="mt-10 flex gap-3 overflow-x-scroll lg:mt-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {[...IMAGES, ...IMAGES].map((src, i) => (
          <div key={i} className="relative aspect-[4/3] w-[80%] shrink-0 overflow-hidden bg-neutral-200 sm:w-[45%] lg:w-[32%]" aria-hidden={i >= IMAGES.length}>
            <Image src={src} alt={i < IMAGES.length ? `Beatmemo Rooftop, foto ${i + 1}` : ""} fill className="object-cover" sizes="(max-width:640px) 80vw, 33vw" />
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto mt-10 flex flex-wrap items-center gap-x-8 gap-y-6 px-4 sm:px-6 lg:px-8">
        <a href={whatsappLink("Hola, quiero cotizar un evento en el Rooftop de Beatmemo.", ROOFTOP_WHATSAPP)}
          target="_blank" rel="noopener noreferrer"
          className="bg-[#111111] px-8 py-3.5 text-lg font-medium text-white transition-colors hover:bg-[#333]">
          Cotizar por WhatsApp
        </a>
        <Link href="/rooftop" className={LINK}>Conocer el Rooftop</Link>
        <a href={ROOFTOP_CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" className={LINK}>Instagram</a>
      </div>
    </section>
  );
}
