// src/components/admin/ContenidoClient.tsx
"use client";
// Contenido del sitio (opción B + C): una pestaña por página y un mosaico por
// sección, en el orden real de la página. Al elegir uno:
//  - pantallas anchas (xl): el resto queda como MAPA de la página a la
//    izquierda del editor (bloques apilados con su color de fondo);
//  - pantallas chicas: se pliega en un RIEL de miniaturas arriba del editor.
// Así siempre se puede saltar a otra sección sin volver atrás.
//
// Cada sección = textos + su contenido (platos, fotos, etiquetas), en dos
// pestañas dentro del editor. Los dos paneles quedan montados: cambiar de
// pestaña no pierde el borrador de los textos.
//
// Estado en la URL (?grupo=pub&seccion=pub_cafe&vista=contenido): se puede
// compartir y recargar; page.tsx lo valida contra el registro. Si la sección
// nueva tiene contenido relacionado, router.replace le pide al server SOLO esos
// datos (filtrados en la consulta); si no, alcanza con history.replaceState.
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { ExternalLink, LayoutGrid, X } from "lucide-react";
import HeroEditor from "./editor/HeroEditor";
import BloqueEditor from "./editor/BloqueEditor";
import { GuardiaCambiosProvider, useGuardia } from "./editor/GuardiaCambios";
import RelacionadoPanel from "./relacionados/RelacionadoPanel";
import {
  GRUPOS_CONTENIDO,
  clavesDeGrupo,
  entrada,
  type ContenidoClave,
  type GrupoContenido,
} from "@/lib/contenido-registro";
import { SITE_URL } from "@/lib/config";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { SiteContent } from "@/lib/site-content";
import type { DatosRelacionado } from "@/lib/contenido-relacionado";

export type Vista = "textos" | "contenido";

interface Props {
  secciones: SiteContent[];
  grupoInicial: GrupoContenido;
  seccionInicial: ContenidoClave | null;
  vistaInicial: Vista;
  /** Platos/fotos/etiquetas de la sección de la URL (null si no tiene). */
  relacionado: DatosRelacionado | null;
}

export default function ContenidoClient(props: Props) {
  return (
    <GuardiaCambiosProvider>
      <MotionConfig reducedMotion="user">
        <Contenido {...props} />
      </MotionConfig>
    </GuardiaCambiosProvider>
  );
}

function Contenido({ secciones, grupoInicial, seccionInicial, vistaInicial, relacionado }: Props) {
  const { pedir } = useGuardia();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const porClave = useMemo(() => new Map(secciones.map((s) => [s.clave, s])), [secciones]);

  const [grupo, setGrupo] = useState<GrupoContenido>(grupoInicial);
  const [activa, setActiva] = useState<ContenidoClave | null>(
    seccionInicial && porClave.has(seccionInicial) ? seccionInicial : null
  );

  const [vista, setVista] = useState<Vista>(vistaInicial);

  // Solo las secciones que existen en la DB (una fila faltante no rompe la grilla).
  const disponibles = (g: GrupoContenido) => clavesDeGrupo(g).filter((c) => porClave.has(c));
  const claves = disponibles(grupo);

  const url = (g: GrupoContenido, c: ContenidoClave | null, v: Vista) => {
    const p = new URLSearchParams({ grupo: g.toLowerCase() });
    if (c) p.set("seccion", c);
    if (c && v === "contenido") p.set("vista", v);
    return `?${p}`;
  };

  const irA = (g: GrupoContenido, c: ContenidoClave | null) =>
    pedir(() => {
      setGrupo(g);
      setActiva(c);
      setVista("textos");
      const destino = url(g, c, "textos");
      // ¿Hace falta traer platos/fotos de otra sección? → server. Si no, solo la URL.
      if (c && entrada(c).relacionado && relacionado?.clave !== c) {
        startTransition(() => router.replace(destino, { scroll: false }));
      } else {
        window.history.replaceState(null, "", destino);
      }
    });

  // Cambiar de pestaña no desmonta nada: no hace falta la guardia.
  const cambiarVista = (v: Vista) => {
    if (!activa) return;
    setVista(v);
    window.history.replaceState(null, "", url(grupo, activa, v));
  };

  const meta = activa ? entrada(activa) : null;
  const seccion = activa ? porClave.get(activa) : undefined;

  return (
    <div className="space-y-6 max-w-6xl">
      <header>
        <h1 className="text-xl md:text-2xl font-serif text-white">Contenido del sitio</h1>
        <p className="text-neutral-400 text-sm">Elegí una sección para editarla. Nada se ve en el sitio hasta que publicás.</p>
      </header>

      {/* Pestañas por página */}
      <div role="tablist" aria-label="Página" className="flex gap-1 overflow-x-auto border-b border-white/10 [scrollbar-width:none]">
        {GRUPOS_CONTENIDO.map((g) => {
          const n = disponibles(g).length;
          if (n === 0) return null;
          const on = g === grupo;
          return (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => !on && irA(g, null)}
              className={`relative shrink-0 min-h-11 px-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                on ? "text-white" : "text-neutral-500 hover:text-neutral-200"
              }`}
            >
              {g} <span className="ml-1 font-medium tracking-normal text-neutral-500">{n}</span>
              {on && <motion.span layoutId="tab-indicador" className="absolute inset-x-2 -bottom-px h-0.5 bg-brand-gold" />}
            </button>
          );
        })}
      </div>

      <LayoutGroup>
        {!activa ? (
          // Mosaicos grandes
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {claves.map((c) => (
              <motion.button
                key={c}
                layoutId={`mosaico-${c}`}
                type="button"
                onClick={() => irA(grupo, c)}
                className="group text-left rounded-xl overflow-hidden bg-neutral-900 border border-white/10 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-brand-gold transition-colors"
              >
                <Miniatura clave={c} seccion={porClave.get(c)} className="aspect-[16/9]" />
                <span className="block px-3 py-2.5">
                  <span className="block font-semibold text-white text-sm">{entrada(c).nombre}</span>
                  <span className="block text-xs text-neutral-400 line-clamp-2">{entrada(c).donde}</span>
                </span>
              </motion.button>
            ))}
          </div>
        ) : (
          // Riel de miniaturas (< xl): el resto del grupo queda a mano
          <div className="xl:hidden flex gap-2 overflow-x-auto pb-1 snap-x [scrollbar-width:thin]">
            <button
              type="button"
              onClick={() => irA(grupo, null)}
              className="shrink-0 w-20 rounded-lg border border-white/10 text-neutral-400 hover:text-white hover:border-white/30 flex flex-col items-center justify-center gap-1 text-[11px]"
            >
              <LayoutGrid size={16} aria-hidden="true" /> Todas
            </button>
            {claves.map((c) => {
              const on = c === activa;
              return (
                <motion.button
                  key={c}
                  layoutId={`mosaico-${c}`}
                  type="button"
                  aria-current={on ? "true" : undefined}
                  onClick={() => !on && irA(grupo, c)}
                  className={`snap-start shrink-0 w-36 text-left rounded-lg overflow-hidden bg-neutral-900 border-2 transition-[opacity,border-color] ${
                    on ? "border-brand-gold" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Miniatura clave={c} seccion={porClave.get(c)} className="h-14" />
                  <span className="block px-2.5 py-1.5 text-xs font-semibold text-white truncate">{entrada(c).nombre}</span>
                </motion.button>
              );
            })}
          </div>
        )}
      </LayoutGroup>

      {activa && (
        <div className="xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-6 xl:items-start">
          <MapaPagina claves={claves} activa={activa} onElegir={(c) => irA(grupo, c)} onTodas={() => irA(grupo, null)} />
          <AnimatePresence mode="wait">
            {activa && meta && seccion && (
              <motion.section
                key={activa}
                aria-label={`Editar ${meta.nombre}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="rounded-xl border border-white/10 bg-neutral-950 p-4 md:p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">{grupo}</p>
                    <h2 className="text-lg font-semibold text-white">{meta.nombre}</h2>
                    <a
                      href={`${SITE_URL}${meta.ruta}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
                    >
                      <ExternalLink size={13} aria-hidden="true" /> Ver esta sección en el sitio
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => irA(grupo, null)}
                    aria-label="Cerrar y volver a los mosaicos"
                    className="shrink-0 w-11 h-11 grid place-items-center rounded-lg border border-white/10 text-neutral-400 hover:text-white"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>

                {meta.relacionado && (
                  <div role="tablist" aria-label="Qué editar" className="inline-flex gap-1 rounded-lg border border-white/10 bg-neutral-900 p-1">
                    {(["textos", "contenido"] as const).map((v) => {
                      const on = vista === v;
                      const cuenta = relacionado?.clave === activa ? cantidad(relacionado) : null;
                      return (
                        <button
                          key={v}
                          type="button"
                          role="tab"
                          aria-selected={on}
                          onClick={() => !on && cambiarVista(v)}
                          className={`min-h-9 rounded-md px-3.5 text-sm font-semibold transition-colors ${
                            on ? "bg-white text-black" : "text-neutral-400 hover:text-white"
                          }`}
                        >
                          {v === "textos" ? "Textos" : meta.relacionado!.nombre}
                          {v === "contenido" && cuenta !== null && (
                            <span className={`ml-1.5 text-xs ${on ? "text-neutral-600" : "text-neutral-500"}`}>{cuenta}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Los dos paneles quedan montados (hidden): el borrador no se pierde. */}
                <div hidden={vista !== "textos"}>
                  {meta.editor === "hero" ? (
                    <HeroEditor seccion={seccion} />
                  ) : (
                    <BloqueEditor
                      clave={activa}
                      seccion={seccion}
                      // Platos/fotos/whiskies nuevos llegan como otro objeto: el espejo se recarga.
                      recarga={relacionado?.clave === activa ? relacionado : null}
                    />
                  )}
                </div>
                {meta.relacionado && (
                  <div hidden={vista !== "contenido"}>
                    <RelacionadoPanel clave={activa} rel={meta.relacionado} datos={relacionado} />
                  </div>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function cantidad(d: DatosRelacionado): number | null {
  switch (d.tipo) {
    case "platos":
    case "destacados":
      return d.items.length;
    case "fotos":
      return d.fotos.length;
    case "whiskies":
      return d.whiskies.length;
    case "recorrido":
      return d.recorrido.length;
    default:
      return null;
  }
}

/** Mapa vertical de la página (xl+): cada sección con su fondo, en orden. */
function MapaPagina({
  claves, activa, onElegir, onTodas,
}: {
  claves: ContenidoClave[];
  activa: ContenidoClave;
  onElegir: (c: ContenidoClave) => void;
  onTodas: () => void;
}) {
  return (
    <nav aria-label="Mapa de la página" className="hidden xl:flex flex-col gap-1.5 sticky top-6 rounded-xl border border-white/10 bg-neutral-950 p-2.5">
      <button type="button" onClick={onTodas} className="flex items-center gap-1.5 px-1.5 pb-1.5 text-[11px] text-neutral-400 hover:text-white">
        <LayoutGrid size={13} aria-hidden="true" /> Ver mosaicos
      </button>
      {claves.map((c) => {
        const { tono, nombre, editor, campos } = entrada(c);
        const on = c === activa;
        const crema = tono === "crema";
        // Los encabezados ocupan más alto en la página real: el mapa lo respeta.
        const alto = editor === "hero" || campos.includes("imagen") ? "h-16" : campos.length <= 2 ? "h-8" : "h-11";
        return (
          <button
            key={c}
            type="button"
            aria-current={on ? "true" : undefined}
            onClick={() => !on && onElegir(c)}
            className={`relative ${alto} flex items-end rounded-md px-2 py-1.5 text-left text-[11px] font-semibold leading-tight ring-2 ring-inset transition-[box-shadow,opacity] ${
              crema ? "bg-[#FAF7F2] text-[#2C2924]" : "bg-[#130F0D] text-neutral-100"
            } ${on ? "ring-brand-gold" : "ring-transparent opacity-75 hover:opacity-100"}`}
          >
            {on && <motion.span layoutId="mapa-marca" className="absolute -left-2.5 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-brand-gold" />}
            {nombre}
          </button>
        );
      })}
    </nav>
  );
}

/** Foto real de la sección si la usa; si no, su color de fondo con "líneas" de texto. */
function Miniatura({ clave, seccion, className }: { clave: ContenidoClave; seccion?: SiteContent; className: string }) {
  const { tono, campos } = entrada(clave);
  const foto = campos.includes("imagen") ? seccion?.imagen_url : clave === "home_hero" ? seccion?.slides?.[0]?.imagen : "";
  const crema = tono === "crema";

  return (
    <span
      aria-hidden="true"
      className={`relative block overflow-hidden ${className} ${crema ? "bg-[#FAF7F2]" : "bg-[#130F0D]"}`}
    >
      {foto ? (
        // eslint-disable-next-line @next/next/no-img-element -- miniatura chica de Cloudinary ya optimizada
        <img src={getOptimizedImageUrl(foto, 480, 270)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80" />
      ) : (
        <span className="absolute left-3 bottom-3 right-1/3 space-y-1.5">
          <span className={`block h-1 w-1/3 rounded ${crema ? "bg-[#A68966]/60" : "bg-brand-red/70"}`} />
          <span className={`block h-2 rounded ${crema ? "bg-[#2C2924]/70" : "bg-white/70"}`} />
        </span>
      )}
    </span>
  );
}
