"use client";
// src/components/admin/editor/HeroEditor.tsx
// Editor del hero del home con espejo en vivo (opción B: campos + vista previa).
// Nada se publica hasta "Publicar": el borrador vive en este estado y viaja
// al espejo por postMessage. Las imágenes nuevas quedan locales (blob:) y se
// suben recién al publicar (Fase 4). Un solo guardado → updateHomeHero.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import EditorShell from "./EditorShell";
import ImagenCampo from "./ImagenCampo";
import { useImagenesLocales } from "./useImagenesLocales";
import { updateHomeHero } from "@/actions/site-content";
import type { SiteContent } from "@/lib/site-content";

interface Slide { imagen: string; palabra: string }
interface HeroState { titulo: string; subtitulo: string; cuerpo: string; slides: Slide[] }

const MAX_SLIDES = 4;

function avisar(msg: string): false {
  toast.error(msg);
  return false;
}

function desdeSeccion(s: SiteContent): HeroState {
  return {
    titulo: s.titulo ?? "",
    subtitulo: s.subtitulo ?? "",
    cuerpo: s.cuerpo ?? "",
    slides: s.slides ?? [],
  };
}

export default function HeroEditor({ seccion }: { seccion: SiteContent }) {
  const router = useRouter();
  const imagenes = useImagenesLocales("beatmemo/hero");
  const [publicado, setPublicado] = useState<HeroState>(() => desdeSeccion(seccion));
  const [borrador, setBorrador] = useState<HeroState>(publicado);
  const [guardando, setGuardando] = useState(false);

  const sucio = useMemo(() => JSON.stringify(borrador) !== JSON.stringify(publicado), [borrador, publicado]);

  const set = <K extends keyof HeroState>(k: K, v: HeroState[K]) => setBorrador((b) => ({ ...b, [k]: v }));
  const setSlide = (i: number, patch: Partial<Slide>) =>
    set("slides", borrador.slides.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const moverSlide = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= borrador.slides.length) return;
    const next = [...borrador.slides];
    [next[i], next[j]] = [next[j], next[i]];
    set("slides", next);
  };

  const descartar = () => {
    setBorrador(publicado);
    imagenes.liberar();
  };

  const guardar = async (): Promise<boolean> => {
    // UX: avisamos antes de ir al server (que revalida igual con Zod).
    if (borrador.slides.length === 0) return avisar("Agregá al menos 1 slide");
    for (const [i, s] of borrador.slides.entries()) {
      if (!s.imagen) return avisar(`El slide ${i + 1} no tiene imagen`);
      if (!s.palabra.trim()) return avisar(`El slide ${i + 1} no tiene palabra`);
    }
    setGuardando(true);
    try {
      const subidas = await imagenes.subirPendientes(borrador.slides.map((s) => s.imagen));
      const final: HeroState = {
        ...borrador,
        slides: borrador.slides.map((s) => ({ ...s, imagen: subidas.get(s.imagen) ?? s.imagen })),
      };
      const res = await updateHomeHero(final);
      if (!res.success) {
        toast.error(res.error || "No se pudo guardar");
        return false;
      }
      setPublicado(final);
      setBorrador(final);
      imagenes.liberar();
      toast.success("Portada publicada");
      router.refresh();
      return true;
    } catch (e) {
      console.error("[HeroEditor]", e);
      toast.error(e instanceof Error ? e.message : "Error de conexión. Probá de nuevo.");
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const inputCls =
    "w-full bg-neutral-900 border border-neutral-800 text-white p-2.5 rounded text-sm focus:border-brand-red outline-none";
  const labelCls = "block text-sm text-neutral-400 mb-1";

  return (
    <EditorShell
      clave="home_hero"
      draft={borrador}
      sucio={sucio}
      guardando={guardando}
      onDescartar={descartar}
      onPublicar={guardar}
    >
      <div>
        <label className={labelCls} htmlFor="hero-subtitulo">Línea superior</label>
        <input id="hero-subtitulo" value={borrador.subtitulo} onChange={(e) => set("subtitulo", e.target.value)} className={inputCls} maxLength={200} />
      </div>
      <div>
        <label className={labelCls} htmlFor="hero-titulo">Título</label>
        <input id="hero-titulo" value={borrador.titulo} onChange={(e) => set("titulo", e.target.value)} className={inputCls} maxLength={120} />
      </div>
      <div>
        <label className={labelCls} htmlFor="hero-cuerpo">Bajada</label>
        <textarea id="hero-cuerpo" value={borrador.cuerpo} onChange={(e) => set("cuerpo", e.target.value)} rows={3} className={inputCls} maxLength={2000} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-neutral-400">Slides <span className="text-neutral-600">(imagen + palabra de “Descubrí…”)</span></p>
          <span className="text-xs text-neutral-500">{borrador.slides.length}/{MAX_SLIDES}</span>
        </div>

        {borrador.slides.map((s, i) => (
          <div key={i} className="flex gap-3 items-start p-3 bg-neutral-950 border border-neutral-800 rounded-lg">
            <div className="flex flex-col gap-1 pt-1">
              <button type="button" onClick={() => moverSlide(i, -1)} disabled={i === 0} className="text-neutral-500 hover:text-white disabled:opacity-20 p-0.5" aria-label={`Subir slide ${i + 1}`}><ArrowUp size={15} /></button>
              <span className="text-[10px] text-center text-neutral-600 font-mono">{i + 1}</span>
              <button type="button" onClick={() => moverSlide(i, 1)} disabled={i === borrador.slides.length - 1} className="text-neutral-500 hover:text-white disabled:opacity-20 p-0.5" aria-label={`Bajar slide ${i + 1}`}><ArrowDown size={15} /></button>
            </div>

            <div className="w-24 shrink-0">
              <ImagenCampo
                compacto
                etiqueta="Imagen"
                valor={s.imagen}
                onElegir={(file) => {
                  const url = imagenes.elegir(file);
                  if (url) setSlide(i, { imagen: url });
                }}
                onQuitar={() => setSlide(i, { imagen: "" })}
              />
            </div>

            <div className="flex-1 min-w-0">
              <label className="block text-xs text-neutral-500 mb-1" htmlFor={`hero-palabra-${i}`}>Palabra</label>
              <input
                id={`hero-palabra-${i}`}
                value={s.palabra}
                onChange={(e) => setSlide(i, { palabra: e.target.value })}
                placeholder="el pub"
                maxLength={30}
                className="w-full bg-neutral-900 border border-neutral-800 text-white p-2 rounded text-sm outline-none focus:border-brand-red"
              />
            </div>

            <button type="button" onClick={() => set("slides", borrador.slides.filter((_, idx) => idx !== i))} className="text-neutral-500 hover:text-red-400 p-1 mt-5" aria-label={`Eliminar slide ${i + 1}`}><Trash2 size={16} /></button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => set("slides", [...borrador.slides, { imagen: "", palabra: "" }])}
          disabled={borrador.slides.length >= MAX_SLIDES}
          className="inline-flex items-center gap-1.5 text-sm text-brand-gold hover:text-brand-gold/80 disabled:opacity-40"
        >
          <Plus size={15} /> Agregar slide
        </button>
      </div>
    </EditorShell>
  );
}
