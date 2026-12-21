// src/components/home/PubUI.tsx
"use client";

import { useRef } from "react";
import type { SiteContent } from "@/lib/site-content";
import Image from "next/image";
import Link from "next/link";
import { WheatOff, Leaf } from "lucide-react";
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
    <section   ref={containerRef} className="w-full bg-[#F5F4F0] py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-16 sm:gap-24 lg:gap-40">
        {/* BLOQUE A: SPLIT EDITORIAL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <motion.div
            variants={fadeUpVariant} initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="relative w-full aspect-[5/4] lg:aspect-[3/4] rounded-sm overflow-hidden shadow-xl"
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
              <h2 className="font-serif font-bold text-white text-3xl leading-tight tracking-tight">
                {contenido?.titulo ?? <>Classic Pub. Premium Taste.</>}
              </h2>
            </div>
          </motion.div>
          <motion.div
            variants={fadeUpVariant} initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="flex flex-col justify-center"
          >           
            
            <h2 className="hidden lg:block font-serif font-bold text-4xl lg:text-6xl text-brand-black-100 tracking-tight leading-tight mb-8">
              {contenido?.titulo ?? <>Classic Pub.<br />Premium Taste.</>}
            </h2>
            <p className="font-sans text-gray-600 text-base lg:text-lg leading-relaxed mb-10 max-w-lg">
              {contenido?.cuerpo ??
                "No solo somos el templo del rock, somos el punto de encuentro donde la gastronomía de alto vuelo se cruza con la historia. Descubrí nuestra selección de hamburguesas artesanales, tapeo de autor y coctelería clásica."}
            </p>
            <blockquote className="border-l-2 border-accent-gold-vibrant px-6 mt-4 max-w-lg">
              <p className="font-sans text-accent-gold-dark text-sm lg:text-md italic leading-relaxed mb-2">
                En gastronomía se descarta cerca de 2,5&nbsp;kg de comida por local
                cada día, y casi un tercio son sobras que quedan en el plato.
              </p>
              <p className="font-sans text-gray-500 text-sm lg:text-lg font-medium leading-relaxed">
                Cocinamos en cantidad justa: menos desperdicio, más frescura.
                Y si algo te sobra, pedilo para llevar — que no quede nada en el camino.
              </p>
            </blockquote>
          </motion.div>
        </div>

        {/* BLOQUE B: BENTO. Solo si hay items destacados. */}
        {hero && (
          <motion.div
            variants={fadeUpVariant} initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="flex flex-col gap-8 lg:gap-10"
          >
          <div className="mb-8 bg-brand-white-100 rounded-md px-6 py-4 lg:px-10 lg:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center justify-between gap-4 ">
              <span className="text-brand-black-100 uppercase tracking-[0.3em]  text-lg sm:text-sm font-bold">
                {contenido?.subtitulo ?? "Nuestra Cocina"}
              </span>
              <div className="hidden sm:block"><SelloDietario /></div>
            </div>
            {/* Móvil: sellos en banda propia */}
            <div className="sm:hidden mt-4 flex items-center justify-center gap-4 border-y border-brand-black-100/10 py-3">
              <SelloDietario />
            </div>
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
        )}

        {/* BLOQUE C: BANNER CONVERSIÓN — conservá el tuyo si difiere */}
        <motion.div
          variants={fadeUpVariant} initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="w-full bg-brand-black-100 p-10 lg:p-16 rounded-sm flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl"
        >
          <div className="max-w-xl">
            <h3 className="font-serif font-bold text-3xl lg:text-4xl text-brand-white-100 leading-tight mb-4 text-center md:text-left">
              Explorá la experiencia completa.
            </h3>
          </div>
          <Link
            href="/pub"
            className="shrink-0 bg-brand-white-100 text-brand-black-100 px-10 py-4 rounded-sm font-sans font-bold tracking-widest uppercase text-xs hover:bg-white transition-colors"
          >
            Descubrí nuestra Carta
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// Tarjeta del bento. 
function getTipoItem(categoria: string): "comida" | "trago" {
  const cat = (categoria || "").trim().toLowerCase();
  const esTrago = cat === "cocktail" || cat === "tragos" || cat === "bebida";
  return esTrago ? "trago" : "comida";
}

// Ícono en glassmorphism, esquina sup-der. Sutil, sin texto, sobrevive en card chica.
function TipoIcon({ categoria }: { categoria: string }) {
  const tipo = getTipoItem(categoria);
  return (
    <div role="img"
      className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm
                 border border-accent-gold-vibrant flex items-center justify-center text-white/90"
      title={tipo === "trago" ? "Coctelería" : "Cocina"}
    >
      {tipo === "trago" ? (
        // copa de cóctel
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4h16l-8 9z" /><line x1="12" y1="13" x2="12" y2="21" /><line x1="8" y1="21" x2="16" y2="21" />
        </svg>
      ) : (
        // tenedor + cuchillo
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3v6a2 2 0 0 0 2 2v10M8 3v5M10 3v5M18 3c-1.5 0-3 1.5-3 5s1.5 4 3 4v9" />
        </svg>
      )}
    </div>
  );
}

// Sello dietario del home: "Somos" + Sin TACC + Vegetariano. 
function SelloDietario() {
  const badges = (
    <>
      <span className="inline-flex items-center gap-1.5 bg-brand-white-100 rounded-full border border-brand-black-100/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-accent-gold-dark">
        <WheatOff size={13} strokeWidth={2} className="text-accent-gold-dark" aria-hidden="true" />
        Sin T.A.C.C.
      </span>
      <span className="inline-flex items-center gap-1.5 bg-brand-white-100 rounded-full border border-brand-black-100/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-accent-gold-dark">
        <Leaf size={13} strokeWidth={2} className="text-accent-gold-dark" aria-hidden="true" />
        Vegetariano
      </span>
    </>
  );

  return (
    <div className="flex items-center gap-2.5 shrink-0 text-accent-gold-dark">
      <span className="text-xs font-bold uppercase tracking-[0.25em] shrink-0">Somos</span>
      <div className="flex items-center gap-2 flex-wrap">{badges}</div>
    </div>
  );
}

// HERO: imagen grande, rótulo + título + descripción + badges sobre degradé.
function BentoHero({ item }: { item: PubItem }) {
  return (
    <div className="group relative overflow-hidden rounded-sm bg-gray-200 aspect-[4/3] lg:aspect-auto lg:min-h-[440px]">
      <TipoIcon categoria={item.categoria} />
      <Image
        src={getOptimizedImageUrl(item.url_imagen, 800, 800)}
        alt={item.nombre} fill
        className="object-cover transition-transform duration-1000 group-hover:scale-105"
        sizes="(max-width: 1024px) 100vw, 50vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-5 lg:p-7">
        <h4 className="font-sans font-bold text-white uppercase tracking-wide leading-tight text-2xl lg:text-4xl mb-2">
          {item.nombre}
        </h4>
        {item.descripcion && (
          <p className="font-sans text-white/85 text-sm lg:text-base line-clamp-2 max-w-md mb-3">
            {item.descripcion}
          </p>
        )}
        <AtributoBadges item={item} />
      </div>
    </div>
  );
}

// HORIZONTAL: imagen a la izquierda, texto al lado. Para los 2 del costado.
function BentoHorizontal({ item }: { item: PubItem }) {
  return (
    <div className="group flex gap-4 bg-white/50 rounded-sm overflow-hidden p-2 flex-1 min-h-[130px]">
      <div className="relative w-32 lg:w-40 shrink-0 overflow-hidden rounded-sm bg-gray-200">
        <TipoIcon categoria={item.categoria} />
        <Image
          src={getOptimizedImageUrl(item.url_imagen, 320, 320)}
          alt={item.nombre} fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="160px"
        />
      </div>
      <div className="flex flex-col justify-center py-2 pr-2 min-w-0">
        <h4 className="font-sans font-bold text-brand-black-100 uppercase tracking-wide text-base lg:text-lg leading-tight mb-1 truncate">
          {item.nombre}
        </h4>
        {item.descripcion && (
          <p className="font-sans text-gray-600 text-xs lg:text-sm line-clamp-2 mb-2">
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
        <TipoIcon categoria={item.categoria} />
        <Image
          src={getOptimizedImageUrl(item.url_imagen, 400, 300)}
          alt={item.nombre} fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 300px"
        />
        {/* Nombre sobre la imagen, con gradient que asegura lectura */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-serif font-bold text-white text-sm lg:text-base leading-tight line-clamp-2">
            {item.nombre}
          </h3>
        </div>
      </div>
      <AtributoBadges item={item} max={3} />
    </div>
  );
}