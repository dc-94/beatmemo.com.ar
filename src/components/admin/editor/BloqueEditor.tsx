"use client";
// src/components/admin/editor/BloqueEditor.tsx
// Editor de bloques de site_content con espejo en vivo: encabezados de página
// (Pub, Museo, Agenda) y bloques del home (Pub, Museo).
// Muestra SOLO los campos que esa página realmente usa: editar algo que nunca
// aparece en el sitio es justo lo que confundía a los dueños.
import { Fragment, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import CloudinaryWidget from "../CloudinaryWidget";
import EditorShell from "./EditorShell";
import { updateSiteContent } from "@/actions/site-content";
import type { BloqueClave } from "@/lib/preview/protocol";
import type { SeccionData } from "../ContenidoForm";

type Campo = "imagen" | "subtitulo" | "titulo" | "cuerpo" | "cta";

// Qué renderiza cada bloque (verificado en AgendaHero / MuseoHero / PubHero /
// PubUI / MuseoEspacioSection). En ese orden aparecen en el formulario.
const CAMPOS: Record<BloqueClave, Campo[]> = {
  agenda: ["imagen", "subtitulo", "titulo"],
  museo: ["imagen", "subtitulo", "titulo", "cta", "cuerpo"],
  pub: ["imagen", "subtitulo", "titulo", "cuerpo", "cta"],
  home_pub: ["imagen", "titulo", "cuerpo", "subtitulo"],
  home_museo: ["subtitulo", "titulo", "cuerpo"],
};

const ETIQUETA_SUBTITULO: Partial<Record<BloqueClave, string>> = {
  home_pub: "Título de la franja de platos",
};

const ETIQUETA_CUERPO: Record<BloqueClave, string> = {
  agenda: "Texto",
  museo: "Introducción (debajo de la foto, con letra capital)",
  pub: "Bajada",
  home_pub: "Texto",
  home_museo: "Texto",
};

interface Estado {
  imagen_url: string;
  alt_texto: string;
  titulo: string;
  subtitulo: string;
  cuerpo: string;
  cta_mostrar: boolean;
  cta_texto: string;
  cta_link: string;
}

function desdeSeccion(s: SeccionData): Estado {
  return {
    imagen_url: s.imagen_url ?? "",
    alt_texto: s.alt_texto ?? "",
    titulo: s.titulo ?? "",
    subtitulo: s.subtitulo ?? "",
    cuerpo: s.cuerpo ?? "",
    cta_mostrar: s.cta_mostrar,
    cta_texto: s.cta_texto ?? "",
    cta_link: s.cta_link ?? "",
  };
}

export default function BloqueEditor({ clave, seccion }: { clave: BloqueClave; seccion: SeccionData }) {
  const router = useRouter();
  const campos = CAMPOS[clave];
  const [publicado, setPublicado] = useState<Estado>(() => desdeSeccion(seccion));
  const [b, setB] = useState<Estado>(publicado);
  const [guardando, setGuardando] = useState(false);

  const sucio = useMemo(() => JSON.stringify(b) !== JSON.stringify(publicado), [b, publicado]);
  const set = <K extends keyof Estado>(k: K, v: Estado[K]) => setB((prev) => ({ ...prev, [k]: v }));

  const publicar = async () => {
    setGuardando(true);
    try {
      // Mandamos TODOS los campos (también los que esta página no muestra) para
      // que updateSiteContent no los pise con sus defaults vacíos.
      const fd = new FormData();
      fd.set("clave", clave);
      for (const [k, v] of Object.entries(b)) fd.set(k, typeof v === "boolean" ? String(v) : v);

      const res = await updateSiteContent(fd);
      if (res.success) {
        setPublicado(b);
        toast.success("Cambios publicados");
        router.refresh();
      } else {
        toast.error(res.error || "No se pudo guardar");
        if (res.fieldErrors) Object.values(res.fieldErrors).flat().forEach((m) => m && toast.error(m));
      }
    } catch (e) {
      console.error("[BloqueEditor]", e);
      toast.error("Error de conexión. Probá de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  const inputCls =
    "w-full bg-neutral-900 border border-neutral-800 text-white p-2.5 rounded text-sm focus:border-brand-red outline-none";
  const labelCls = "block text-sm text-neutral-400 mb-1";
  const id = (c: string) => `${clave}-${c}`;

  const bloques: Record<Campo, ReactNode> = {
    imagen: (
          <div className="space-y-3">
            <div>
              <p className={labelCls}>{clave === "home_pub" ? "Foto" : "Foto de fondo"}</p>
              {b.imagen_url ? (
                <div className="flex items-center gap-3 p-2 bg-neutral-900 border border-neutral-800 rounded">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.imagen_url} alt="" className="h-14 w-24 object-cover rounded" />
                  <span className="text-green-500 text-xs flex-1">✓ Imagen cargada</span>
                  <button type="button" onClick={() => set("imagen_url", "")} className="text-red-500 hover:text-red-400 text-xs font-semibold px-2 py-1">
                    Quitar
                  </button>
                </div>
              ) : (
                // Fase 4: la imagen va a quedar como blob local hasta "Publicar".
                <CloudinaryWidget folder="beatmemo/hero" label="Subir imagen" onSuccess={(url) => set("imagen_url", url)} />
              )}
            </div>
            <div>
              <label className={labelCls} htmlFor={id("alt")}>
                Descripción de la foto <span className="text-neutral-600">(para lectores de pantalla y Google)</span>
              </label>
              <input id={id("alt")} value={b.alt_texto} onChange={(e) => set("alt_texto", e.target.value)} className={inputCls} maxLength={200} />
            </div>
          </div>
    ),
    subtitulo: (
          <div>
            <label className={labelCls} htmlFor={id("subtitulo")}>{ETIQUETA_SUBTITULO[clave] ?? "Línea superior"}</label>
            <input id={id("subtitulo")} value={b.subtitulo} onChange={(e) => set("subtitulo", e.target.value)} className={inputCls} maxLength={200} />
          </div>
    ),
    titulo: (
          <div>
            <label className={labelCls} htmlFor={id("titulo")}>Título</label>
            <input id={id("titulo")} value={b.titulo} onChange={(e) => set("titulo", e.target.value)} className={inputCls} maxLength={120} />
          </div>
    ),
    cuerpo: (
          <div>
            <label className={labelCls} htmlFor={id("cuerpo")}>{ETIQUETA_CUERPO[clave]}</label>
            <textarea id={id("cuerpo")} value={b.cuerpo} onChange={(e) => set("cuerpo", e.target.value)} rows={4} className={inputCls} maxLength={2000} />
          </div>
    ),
    cta: (
          <div className="border border-neutral-800 rounded p-4 space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={b.cta_mostrar} onChange={(e) => set("cta_mostrar", e.target.checked)} className="w-4 h-4 accent-brand-red" />
              <span className="text-sm text-white font-medium">Mostrar botón</span>
            </label>
            {b.cta_mostrar && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className={labelCls} htmlFor={id("cta-texto")}>Texto del botón</label>
                  <input id={id("cta-texto")} value={b.cta_texto} onChange={(e) => set("cta_texto", e.target.value)} className={inputCls} maxLength={40} placeholder="Ver menú" />
                </div>
                <div>
                  <label className={labelCls} htmlFor={id("cta-link")}>
                    Destino <span className="text-neutral-600">(/menu o https://…)</span>
                  </label>
                  <input id={id("cta-link")} value={b.cta_link} onChange={(e) => set("cta_link", e.target.value)} className={inputCls} placeholder="/menu" />
                </div>
              </div>
            )}
          </div>
    ),
  };

  return (
    <EditorShell
      clave={clave}
      draft={b}
      sucio={sucio}
      guardando={guardando}
      onDescartar={() => setB(publicado)}
      onPublicar={publicar}
    >
      {campos.map((c) => <Fragment key={c}>{bloques[c]}</Fragment>)}
    </EditorShell>
  );
}
