"use client";
// src/components/preview/PreviewHost.tsx
// El espejo: renderiza el MISMO componente que ve el visitante, con los datos
// publicados + el borrador que llega del editor por postMessage.
import { useEffect, useState, type ComponentProps } from "react";
import HeroSectionView from "@/components/home/HeroSectionView";
import AgendaHero from "@/components/heroes/AgendaHero";
import MuseoHero from "@/components/heroes/MuseoHero";
import PubHero from "@/components/heroes/PubHero";
import PubUI from "@/components/home/PubUI";
import MuseoEspacioSection from "@/components/home/MuseoEspacioSection";
import PubSeccionPreview from "./PubSeccionPreview";
import RooftopPreview from "./RooftopPreview";
import type { SiteContent } from "@/lib/site-content";
import type { HeroContenido } from "@/components/heroes/types";
import type { PubSeccionDatos } from "@/lib/preview/pub-seccion";
import type { ContenidoRooftop } from "@/lib/rooftop-vista";
import {
  PREVIEW_CHANNEL,
  isPubSeccionClave,
  parentMessageSchema,
  type HeroDraft,
  type PageHeroClave,
  type PageHeroDraft,
  type PreviewMessage,
  type PubSeccionClave,
  type RooftopDraft,
} from "@/lib/preview/protocol";

type HeroProps = ComponentProps<typeof HeroSectionView>;
type PubHomeProps = ComponentProps<typeof PubUI>;
type MuseoHomeProps = ComponentProps<typeof MuseoEspacioSection>;

export type PreviewHostProps =
  | { clave: "home_hero"; initial: HeroProps }
  | { clave: PageHeroClave; initial: HeroContenido | null }
  | { clave: "home_pub"; initial: PubHomeProps }
  | { clave: "home_museo"; initial: MuseoHomeProps | null }
  | { clave: PubSeccionClave; initial: PubSeccionDatos }
  | { clave: "rooftop"; initial: ContenidoRooftop };

type PubSeccionProps = Extract<PreviewHostProps, { clave: PubSeccionClave }>;
const esPubSeccion = (p: PreviewHostProps): p is PubSeccionProps => isPubSeccionClave(p.clave);

// Mismas reglas que HeroSection (server) para que el espejo no "mienta".
function mergeHero(base: HeroProps, d: HeroDraft | null): HeroProps {
  if (!d) return base;
  return {
    ...base,
    titulo: d.titulo ?? base.titulo,
    eyebrow: d.subtitulo ?? base.eyebrow,
    bajada: d.cuerpo ?? base.bajada,
    slides: d.slides
      ? d.slides
          .filter((s) => s.imagen && s.palabra)
          .map((s) => ({ word: s.palabra, img: s.imagen, alt: s.palabra }))
      : base.slides,
  };
}

const VACIO: HeroContenido = {
  imagen_url: null, alt_texto: null, titulo: null, subtitulo: null, cuerpo: null,
  cta_mostrar: false, cta_texto: null, cta_link: null,
};

function mergePagina(base: HeroContenido | null, d: PageHeroDraft | null): HeroContenido | null {
  if (!d) return base;
  return { ...(base ?? VACIO), ...d };
}

// Bloques del home: el borrador pisa solo los campos de texto/foto de site_content.
function mergeContenido(base: SiteContent | null, clave: string, d: PageHeroDraft | null): SiteContent | null {
  if (!d) return base;
  return { clave, ...VACIO, ...(base ?? {}), ...d };
}

const PAGE_HEROES = { agenda: AgendaHero, museo: MuseoHero, pub: PubHero } as const;

export default function PreviewHost(props: PreviewHostProps) {
  const { clave } = props;
  const [draft, setDraft] = useState<HeroDraft | PageHeroDraft | RooftopDraft | null>(null);

  useEffect(() => {
    // Abierta suelta (sin editor alrededor): muestra lo publicado y no escucha nada.
    if (window.parent === window) return;

    const origin = window.location.origin;
    const schema = parentMessageSchema(origin);

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== window.parent) return;
      const parsed = schema.safeParse(e.data);
      if (!parsed.success) return; // silencio: no le damos pistas a un emisor hostil
      const msg = parsed.data;
      if (msg.type === "reset") setDraft(null);
      else if (msg.clave === clave) setDraft(msg.draft);
    };

    window.addEventListener("message", onMessage);
    const ready: PreviewMessage = { channel: PREVIEW_CHANNEL, type: "ready", clave };
    window.parent.postMessage(ready, origin); // targetOrigin fijo, nunca "*"
    return () => window.removeEventListener("message", onMessage);
  }, [clave]);

  let contenido: React.ReactNode;
  if (props.clave === "home_hero") {
    contenido = <HeroSectionView {...mergeHero(props.initial, draft as HeroDraft | null)} />;
  } else if (props.clave === "home_pub") {
    const d = draft as PageHeroDraft | null;
    contenido = <PubUI {...props.initial} contenido={mergeContenido(props.initial.contenido, "home_pub", d)} />;
  } else if (props.clave === "home_museo") {
    const d = draft as PageHeroDraft | null;
    contenido = props.initial ? (
      <MuseoEspacioSection {...props.initial} contenido={mergeContenido(props.initial.contenido, "home_museo", d)} />
    ) : (
      <p className="p-10 text-center text-sm text-neutral-500">Este bloque no se muestra en el home porque no hay fotos marcadas para el home.</p>
    );
  } else if (props.clave === "rooftop") {
    contenido = <RooftopPreview publicado={props.initial} draft={draft as RooftopDraft | null} />;
  } else if (esPubSeccion(props)) {
    // El borrador pisa SOLO la sección que se edita; la vecina (ej. variedades) queda publicada.
    const { clave: c, initial } = props;
    const contenidos = { ...initial.contenidos, [c]: mergeContenido(initial.contenidos[c] ?? null, c, draft as PageHeroDraft | null) };
    contenido = <PubSeccionPreview clave={c} datos={{ ...initial, contenidos }} />;
  } else {
    const Hero = PAGE_HEROES[props.clave];
    contenido = <Hero c={mergePagina(props.initial, draft as PageHeroDraft | null)} />;
  }

  // Los links del espejo no navegan: dentro de vault. llevarían a pantallas del admin.
  return (
    <div onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) e.preventDefault(); }}>
      {contenido}
    </div>
  );
}
