// src/components/home/PubUI.tsx
"use client";

import { useRef } from "react";
import type { SiteContent } from "@/lib/site-content";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, Variants } from "framer-motion";
import AtributoBadges from "@/components/pub/AtributoBadges";
import { getOptimizedImageUrl } from "@/lib/utils";

export interface PubItem {
  id: string;
  nombre: string;
  categoria: string;
  descripcion: string | null;
  url_imagen: string;
  hero_destacado: boolean;
  es_vegetariano: boolean;
  es_vegano: boolean;
  es_sin_tacc: boolean;
  es_nuevo: boolean;
  es_recomendado: boolean;
}

const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.25, 0.1, 0.25, 1] } },
};

export default function PubUI({
  hero,
  rest,
  contenido,
}: {
  hero: PubItem | null;
  rest: PubItem[];
  contenido: SiteContent | null;
}) {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });
  
  if (!hero) return null;

  return (
    <section ref={containerRef} className="w-full bg-[#F5F4F0] py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col gap-16 sm:gap-24 lg:gap-40">
        {/* BLOQUE A: SPLIT EDITORIAL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <motion.div
            variants={fadeUpVariant} initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="relative w-full aspect-[5/4] lg:aspect-[3/4] overflow-hidden"
          >
            <Image
              // Foto editable desde el admin; la histórica queda de respaldo.
              src={contenido?.imagen_url
                ? getOptimizedImageUrl(contenido.imagen_url, 1200, 1500)
                : "https://res.cloudinary.com/djmbcrliu/image/upload/v1781528975/DSC_0168_qcrypi.jpg"}
              alt={contenido?.alt_texto || "Ambiente Gastronómico Beatmemo"}
              fill className="object-cover object-center"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            {/* Título sobre la imagen SOLO en móvil */}
            <div className="lg:hidden absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-black/10 to-transparent p-5">
              <h2 className="font-serif text-white text-3xl leading-tight tracking-tight">
                {contenido?.titulo ?? "Classic Pub, Premium Taste"}
              </h2>
            </div>
          </motion.div>
          <motion.div
            variants={fadeUpVariant} initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="flex flex-col justify-center"
          >
            <h2 className="hidden lg:block font-serif text-4xl lg:text-6xl text-brand-black-100 tracking-tight leading-tight mb-8">
              {contenido?.titulo ?? "Classic Pub, Premium Taste"}
            </h2>
            <p className="font-sans text-[#5C5852] text-lg lg:text-xl leading-relaxed max-w-lg">
              {contenido?.cuerpo ??
                "Rock, buena mesa y mucha historia en el mismo lugar. Hamburguesas artesanales, tapeo y coctelería clásica."}
            </p>
            <blockquote className="mt-10 max-w-lg border-l-2 border-accent-gold-vibrant px-6">
              <p className="font-sans text-sm font-medium leading-relaxed text-[#5C5852] lg:text-lg">
                Cocinamos en cantidad justa: menos desperdicio, más frescura.
                Y si algo te sobra, pedilo para llevar — que no quede nada en el camino.
              </p>
            </blockquote>
          </motion.div>
        </div>

      {/* BLOQUE B: destacados de la cocina */}
        <motion.div
          variants={fadeUpVariant} initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="flex flex-col gap-8 lg:gap-10"
        >
          <div className="flex flex-col gap-2 border-b border-brand-black-100/20 pb-4 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-serif text-3xl lg:text-4xl text-brand-black-100">
              {contenido?.subtitulo ?? "Nuestra cocina"}
            </h2>
            <p className="font-sans text-base text-[#5C5852]">Hay platos sin TACC y vegetarianos</p>
          </div>
          {/* ZONA SUPERIOR: hero grande (izq) + 2 horizontales apilados (der) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BentoHero item={hero} />
            <div className="flex flex-col gap-6">
              {rest.slice(0, 2).map((item) => (
                <BentoHorizontal key={item.id} item={item} />
              ))}
            </div>
          </div>

          {/* ZONA INFERIOR: hasta 4 verticales, space-between si hay menos */}
          {rest.length > 2 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {rest.slice(2, 6).map((item) => (
                <BentoVertical key={item.id} item={item} />
              ))}
            </div>
          )}
        </motion.div>

        {/* BLOQUE C: paso a la carta */}
        <motion.div
          variants={fadeUpVariant} initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="w-full bg-brand-black-100 p-10 lg:p-16 rounded-sm flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl"
        >
          <h2 className="max-w-xl font-serif text-3xl lg:text-4xl text-brand-white-100 leading-tight text-center md:text-left">
            Explorá la experiencia completa.
          </h2>
          <Link
            href="/menu"
            className="shrink-0 bg-brand-white-100 text-brand-black-100 px-10 py-4 rounded-sm font-sans font-bold tracking-widest uppercase text-xs hover:bg-white transition-colors"
          >
            Descubrí nuestra Carta
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// HERO: imagen grande, rótulo + título + descripción + badges sobre degradé.
function BentoHero({ item }: { item: PubItem }) {
  return (
    <div className="group relative overflow-hidden rounded-sm bg-gray-200 aspect-[4/3] lg:aspect-auto lg:min-h-[440px]">
      <Image
        src={getOptimizedImageUrl(item.url_imagen, 800, 800)}
        alt={item.nombre} fill
        className="object-cover transition-transform duration-1000 group-hover:scale-105"
        sizes="(max-width: 1024px) 100vw, 50vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-5 lg:p-7">
        <h3 className="font-serif text-white leading-tight text-2xl lg:text-4xl mb-2">
          {item.nombre}
        </h3>
        {item.descripcion && (
          <p className="font-sans text-white/85 text-sm lg:text-base line-clamp-2 max-w-md mb-3">
            {item.descripcion}
          </p>
        )}
        <AtributoBadges item={item} variant="dark" />
      </div>
    </div>
  );
}

// HORIZONTAL: imagen a la izquierda, texto al lado. Para los 2 del costado.
function BentoHorizontal({ item }: { item: PubItem }) {
  return (
    <div className="group flex gap-4 flex-1 min-h-[130px]">
      <div className="relative w-32 lg:w-40 shrink-0 overflow-hidden rounded-sm bg-gray-200">
        <Image
          src={getOptimizedImageUrl(item.url_imagen, 320, 320)}
          alt={item.nombre} fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="160px"
        />
      </div>
      <div className="flex flex-col justify-center py-2 pr-2 min-w-0">
        <h3 className="font-serif text-brand-black-100 text-lg lg:text-xl leading-tight mb-1 line-clamp-2">
          {item.nombre}
        </h3>
        {item.descripcion && (
          <p className="font-sans text-[#5C5852] text-sm line-clamp-2">
            {item.descripcion}
          </p>
        )}
        <AtributoBadges item={item} />
      </div>
    </div>
  );
}

// VERTICAL: nombre sobre la imagen con degradé + badges debajo. Para los 4 de abajo.
function BentoVertical({ item }: { item: PubItem }) {
  return (
    <div className="group flex flex-col">
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-sm bg-gray-200 mb-2">
        <Image
          src={getOptimizedImageUrl(item.url_imagen, 400, 300)}
          alt={item.nombre} fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 300px"
        />
        {/* Nombre sobre la imagen, con gradient que asegura lectura */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-serif text-white text-base lg:text-lg leading-tight line-clamp-2">
            {item.nombre}
          </h3>
        </div>
      </div>
      <AtributoBadges item={item} max={3} />
    </div>
  );
}