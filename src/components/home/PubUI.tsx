// src/components/home/PubUI.tsx
"use client";

import { useRef } from "react";
import type { SiteContent } from "@/lib/site-content";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { motion, useInView, Variants } from "framer-motion";
import VitrinaPlatos from "@/components/home/VitrinaPlatos";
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
                Cocinamos la cantidad justa: menos desperdicio, alimentos frescos.
                Lo que no consumas, pedilo para llevar: que no quede nada en el camino.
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
            <p className="font-sans text-base text-[#5C5852]">Hay platos libres de gluten y vegetarianos</p>
          </div>
          {/* ZONA SUPERIOR: hero grande (izq) + 2 horizontales apilados (der) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BentoHero item={hero} />
            <div className="flex flex-col lg:gap-6">
              {rest.slice(0, 2).map((item) => (
                <BentoHorizontal key={item.id} item={item} />
              ))}
            </div>
          </div>

          {/* ZONA INFERIOR: hasta 4. Vitrina para deslizar; en computadora, grilla */}
          {rest.length > 2 && (
            <VitrinaPlatos total={rest.slice(2, 6).length}>
              {rest.slice(2, 6).map((item) => (
                <BentoVertical key={item.id} item={item} />
              ))}
            </VitrinaPlatos>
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

// En celular y tablet los tres formatos llevan el texto abajo o al lado de la foto
// y los atributos en palabras. Desde lg vuelve el diseño de computadora.

// HERO: foto grande. En computadora el texto va encima, sobre el degradé.
function BentoHero({ item }: { item: PubItem }) {
  return (
    <div className="group relative lg:min-h-[440px]">
      <div className="relative aspect-[5/4] overflow-hidden rounded-sm sm:aspect-[16/9] bg-gray-200 lg:absolute lg:inset-0 lg:aspect-auto">
        <Image
          src={getOptimizedImageUrl(item.url_imagen, 800, 800)}
          alt={item.nombre} fill
          className="object-cover transition-transform duration-1000 group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-t from-black/80 via-black/15 to-transparent lg:block" />
      </div>
      <div className="pt-4 lg:absolute lg:inset-0 lg:flex lg:flex-col lg:justify-end lg:p-7">
        <h3 className="font-serif text-2xl leading-tight text-brand-black-100 lg:mb-2 lg:text-4xl lg:text-white">
          {item.nombre}
        </h3>
        {item.descripcion && (
          <p className="mt-1 max-w-md font-sans text-base text-[#5C5852] line-clamp-3 lg:mb-3 lg:mt-0 lg:text-white/85 lg:line-clamp-2">
            {item.descripcion}
          </p>
        )}
        <AtributoBadges item={item} variant="dark" enPalabras />
      </div>
    </div>
  );
}

// HORIZONTAL: renglón de carta (texto y foto chica a la derecha).
// En computadora la foto va a la izquierda. Para los 2 del costado.
function BentoHorizontal({ item }: { item: PubItem }) {
  return (
    <div className="group flex items-center gap-4 border-t border-brand-black-100/15 py-5 lg:min-h-[130px] lg:flex-1 lg:items-stretch lg:border-t-0 lg:py-0">
      <div className="relative order-2 size-26 shrink-0 overflow-hidden rounded-sm bg-gray-200 sm:size-32 lg:order-none lg:h-auto lg:w-40">
        <Image
          src={getOptimizedImageUrl(item.url_imagen, 320, 320)}
          alt={item.nombre} fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="160px"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center lg:flex-initial lg:py-2 lg:pr-2">
        <h3 className="mb-1 font-serif text-xl leading-tight text-brand-black-100 line-clamp-2">
          {item.nombre}
        </h3>
        {item.descripcion && (
          <p className="font-sans text-base text-[#5C5852] line-clamp-2 lg:text-sm">
            {item.descripcion}
          </p>
        )}
        <AtributoBadges item={item} enPalabras />
      </div>
    </div>
  );
}

// VERTICAL: tarjeta de la vitrina, con foto alta y texto abajo.
// En computadora, foto apaisada con el nombre encima. Para los 4 de abajo.
function BentoVertical({ item }: { item: PubItem }) {
  // Dos recortes de la misma foto: el navegador baja solo el que va a mostrar.
  const base = { alt: item.nombre, fill: true };
  const { props: alta } = getImageProps({
    ...base, src: getOptimizedImageUrl(item.url_imagen, 800, 1000), sizes: "(max-width: 639px) 80vw, 44vw",
  });
  const { props: apaisada } = getImageProps({
    ...base, src: getOptimizedImageUrl(item.url_imagen, 400, 300), sizes: "300px",
  });

  return (
    <li className="group flex w-4/5 shrink-0 snap-start flex-col sm:w-[44%] lg:w-auto">
      <div className="relative lg:mb-2">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-gray-200 lg:aspect-[4/3]">
          <picture>
            <source media="(min-width: 1024px)" srcSet={apaisada.srcSet} sizes={apaisada.sizes} />
            <img {...alta} alt={item.nombre} className="object-cover transition-transform duration-700 group-hover:scale-105" />
          </picture>
          <div className="absolute inset-0 hidden bg-gradient-to-t from-black/80 via-black/10 to-transparent lg:block" />
        </div>
        <h3 className="mt-4 font-serif text-2xl leading-tight text-brand-black-100 line-clamp-2 lg:absolute lg:inset-x-3 lg:bottom-3 lg:mt-0 lg:text-lg lg:leading-tight lg:text-white">
          {item.nombre}
        </h3>
      </div>
      {item.descripcion && (
        <p className="mt-1 font-sans text-base text-[#5C5852] line-clamp-3 lg:hidden">{item.descripcion}</p>
      )}
      <AtributoBadges item={item} max={3} enPalabras />
    </li>
  );
}
