"use client";
// src/components/admin/editor/BloqueEditor.tsx
// Editor de cualquier bloque de site_content. Qué campos muestra, en qué
// orden y con qué etiqueta sale del registro (contenido-registro.ts): editar
// algo que nunca aparece en el sitio es justo lo que confundía a los dueños.
// El espejo en vivo aparece solo en las secciones que ya lo tienen.
import { Fragment, useMemo, useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import EditorShell from "./EditorShell";
import ImagenCampo from "./ImagenCampo";
import { useImagenesLocales } from "./useImagenesLocales";
import { updateLista, updateSiteContent } from "@/actions/site-content";
import { entrada, etiqueta, type Campo, type ContenidoClave } from "@/lib/contenido-registro";
import type { SiteContent } from "@/lib/site-content";
import type { ActionResponse } from "@/lib/guard";

interface Estado {
  imagen_url: string;
  imagen_bn: boolean;
  alt_texto: string;
  titulo: string;
  subtitulo: string;
  cuerpo: string;
  cta_mostrar: boolean;
  cta_texto: string;
  cta_link: string;
}

function desdeSeccion(s: SiteContent): Estado {
  return {
    imagen_url: s.imagen_url ?? "",
    imagen_bn: s.imagen_bn ?? true,
    alt_texto: s.alt_texto ?? "",
    titulo: s.titulo ?? "",
    subtitulo: s.subtitulo ?? "",
    cuerpo: s.cuerpo ?? "",
    cta_mostrar: s.cta_mostrar,
    cta_texto: s.cta_texto ?? "",
    cta_link: s.cta_link ?? "",
  };
}

const MAX_LISTA = 12; // mismo tope que listaSchema

const inputCls =
  "w-full bg-neutral-900 border border-neutral-800 text-white p-2.5 rounded text-sm focus:border-brand-red outline-none";
const labelCls = "block text-sm text-neutral-400 mb-1";

interface Props {
  clave: ContenidoClave;
  seccion: SiteContent;
  /** Cambia cuando cambian los datos relacionados publicados: recarga el espejo. */
  recarga?: unknown;
}

export default function BloqueEditor({ clave, seccion, recarga }: Props) {
  const { campos, fotoBN } = entrada(clave);
  const imagenes = useImagenesLocales("beatmemo/hero");
  const [publicado, setPublicado] = useState<Estado>(() => desdeSeccion(seccion));
  const [b, setB] = useState<Estado>(publicado);
  const [guardando, setGuardando] = useState(false);
  // La lista (Happy hour) se guarda con su propia action (updateLista); al
  // espejo viaja junto al borrador (ver `draft` abajo).
  const conLista = campos.includes("lista");
  const [listaPublicada, setListaPublicada] = useState<string[]>(() => seccion.lista ?? []);
  const [lista, setLista] = useState<string[]>(listaPublicada);
  const [nuevoItem, setNuevoItem] = useState("");

  const sucio = useMemo(
    () => JSON.stringify(b) !== JSON.stringify(publicado) || JSON.stringify(lista) !== JSON.stringify(listaPublicada),
    [b, publicado, lista, listaPublicada]
  );
  // Lo que ve el espejo: textos + foto + lista (solo el Happy hour la muestra;
  // en el resto viaja vacía y ningún componente la lee).
  const draft = useMemo(() => ({ ...b, lista }), [b, lista]);

  const agregarItem = () => {
    const v = nuevoItem.trim();
    if (!v) return;
    if (lista.length >= MAX_LISTA) return void toast.error(`Máximo ${MAX_LISTA} ítems`);
    setLista((l) => [...l, v]);
    setNuevoItem("");
  };
  const set = <K extends keyof Estado>(k: K, v: Estado[K]) => setB((prev) => ({ ...prev, [k]: v }));

  const descartar = () => {
    setB(publicado);
    setLista(listaPublicada);
    imagenes.liberar();
  };

  const publicar = async (): Promise<boolean> => {
    setGuardando(true);
    try {
      // 1) Fase 4: la imagen local se sube recién ahora.
      const subidas = await imagenes.subirPendientes([b.imagen_url]);
      const final: Estado = { ...b, imagen_url: subidas.get(b.imagen_url) ?? b.imagen_url };

      // 2) Mandamos TODOS los campos (también los que esta sección no muestra)
      // para que updateSiteContent no los pise con sus defaults vacíos.
      const fd = new FormData();
      fd.set("clave", clave);
      for (const [k, v] of Object.entries(final)) fd.set(k, typeof v === "boolean" ? String(v) : v);

      const [res, resLista] = await Promise.all([
        updateSiteContent(fd),
        conLista ? updateLista(clave, lista) : Promise.resolve<ActionResponse>({ success: true }),
      ]);
      if (!res.success || !resLista.success) {
        const err = !res.success ? res : resLista;
        toast.error(err.error || "No se pudo guardar");
        if (!res.success && res.fieldErrors) Object.values(res.fieldErrors).flat().forEach((m) => m && toast.error(m));
        // Lo que sí se guardó queda como publicado: no volver a mandarlo como "pendiente".
        if (res.success) setPublicado(final);
        if (resLista.success) setListaPublicada(lista);
        return false;
      }
      setPublicado(final);
      setB(final);
      setListaPublicada(lista);
      imagenes.liberar();
      toast.success("Cambios publicados");
      return true;
    } catch (e) {
      console.error("[BloqueEditor]", e);
      toast.error(e instanceof Error ? e.message : "Error de conexión. Probá de nuevo.");
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const id = (c: string) => `${clave}-${c}`;

  const bloques: Record<Campo, ReactNode> = {
    imagen: (
      <div className="space-y-3">
        <ImagenCampo
          etiqueta={etiqueta(clave, "imagen")}
          valor={b.imagen_url}
          onElegir={(file) => {
            const url = imagenes.elegir(file);
            if (url) set("imagen_url", url);
          }}
          onQuitar={() => set("imagen_url", "")}
        />
        {fotoBN && (
          <label className="flex items-center gap-2 cursor-pointer text-sm text-white">
            <input type="checkbox" checked={b.imagen_bn} onChange={(e) => set("imagen_bn", e.target.checked)} className="w-4 h-4 accent-brand-red" />
            Mostrar la foto en blanco y negro
          </label>
        )}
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
        <label className={labelCls} htmlFor={id("subtitulo")}>{etiqueta(clave, "subtitulo")}</label>
        <input id={id("subtitulo")} value={b.subtitulo} onChange={(e) => set("subtitulo", e.target.value)} className={inputCls} maxLength={200} />
      </div>
    ),
    titulo: (
      <div>
        <label className={labelCls} htmlFor={id("titulo")}>{etiqueta(clave, "titulo")}</label>
        <input id={id("titulo")} value={b.titulo} onChange={(e) => set("titulo", e.target.value)} className={inputCls} maxLength={120} />
      </div>
    ),
    cuerpo: (
      <div>
        <label className={labelCls} htmlFor={id("cuerpo")}>{etiqueta(clave, "cuerpo")}</label>
        <textarea id={id("cuerpo")} value={b.cuerpo} onChange={(e) => set("cuerpo", e.target.value)} rows={4} className={inputCls} maxLength={2000} />
      </div>
    ),
    lista: (
      <div>
        <p className={labelCls}>{etiqueta(clave, "lista")}</p>
        <ul className="flex flex-wrap gap-2 mb-2" aria-live="polite">
          {lista.map((it, i) => (
            <li key={`${it}-${i}`} className="inline-flex items-center gap-1.5 rounded-full bg-neutral-800 px-2.5 py-1 text-xs text-white">
              {it}
              <button
                type="button"
                onClick={() => setLista((l) => l.filter((_, idx) => idx !== i))}
                className="text-neutral-400 hover:text-red-400"
                aria-label={`Quitar ${it}`}
              >
                <X size={12} aria-hidden="true" />
              </button>
            </li>
          ))}
          {lista.length === 0 && <li className="text-xs text-neutral-600">Sin ítems: el sitio muestra los de siempre.</li>}
        </ul>
        <div className="flex gap-2">
          <input
            id={id("lista")}
            aria-label="Nuevo ítem"
            value={nuevoItem}
            onChange={(e) => setNuevoItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                agregarItem();
              }
            }}
            placeholder="Agregar ítem y Enter…"
            maxLength={40}
            className={inputCls}
          />
          <button
            type="button"
            onClick={agregarItem}
            disabled={lista.length >= MAX_LISTA}
            className="shrink-0 rounded bg-neutral-800 px-3 text-white hover:bg-neutral-700 disabled:opacity-40"
            aria-label="Agregar ítem"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-1 text-[11px] text-neutral-600">{lista.length}/{MAX_LISTA}</p>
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
              <input id={id("cta-link")} value={b.cta_link} onChange={(e) => set("cta_link", e.target.value)} className={inputCls} placeholder="/menu" maxLength={500} />
            </div>
          </div>
        )}
      </div>
    ),
  };

  return (
    <EditorShell clave={clave} draft={draft} recarga={recarga} sucio={sucio} guardando={guardando} onDescartar={descartar} onPublicar={publicar}>
      {campos.map((c) => <Fragment key={c}>{bloques[c]}</Fragment>)}
    </EditorShell>
  );
}
