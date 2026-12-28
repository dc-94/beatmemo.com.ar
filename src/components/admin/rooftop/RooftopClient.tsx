// src/components/admin/rooftop/RooftopClient.tsx
"use client";
// Pantalla del Rooftop: una pestaña por sección, en el orden de la página.
// La pestaña vive en la URL (?seccion=marcas) y el server trae solo sus datos.
// Son links: si hay cambios sin publicar, la GuardiaCambios pregunta antes.
// Va en tema claro (.tema-claro en globals.css), como la página del Rooftop.
import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { GuardiaCambiosProvider } from "../editor/GuardiaCambios";
import ConEspejo from "../editor/ConEspejo";
import PreviewFrame from "../editor/PreviewFrame";
import TextosRooftop from "./TextosRooftop";
import ListaRooftop from "./ListaRooftop";
import { SITE_URL } from "@/lib/config";
import { SECCIONES_ROOFTOP_IDS, seccionRooftop, type ItemRooftop, type SeccionRooftopId } from "@/lib/rooftop-registro";
import type { DatosRooftop } from "@/lib/rooftop-admin";
import type { RooftopDraft } from "@/lib/preview/protocol";

export default function RooftopClient({ seccion, datos }: { seccion: SeccionRooftopId; datos: DatosRooftop | null }) {
  return (
    <div className="tema-claro">
      <GuardiaCambiosProvider>
        <div className="space-y-6">
          <header>
            <h1 className="text-xl md:text-2xl font-extrabold uppercase tracking-tight text-white">Rooftop</h1>
            <a
              href={`${SITE_URL}/rooftop`}
              target="_blank"
              rel="noopener noreferrer"
              className="toque inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white transition-colors"
            >
              <ExternalLink size={13} aria-hidden="true" /> Ver la página
            </a>
          </header>

          <nav aria-label="Secciones del Rooftop" className="flex gap-1 overflow-x-auto border-b border-white/10 [scrollbar-width:none]">
            {SECCIONES_ROOFTOP_IDS.map((id) => {
              const on = id === seccion;
              return (
                <Link
                  key={id}
                  href={`/admin/rooftop?seccion=${id}`}
                  scroll={false}
                  aria-current={on ? "page" : undefined}
                  className={`relative grid min-h-11 shrink-0 place-items-center px-3.5 text-sm font-semibold transition-colors ${
                    on ? "text-white" : "text-neutral-500 hover:text-neutral-200"
                  }`}
                >
                  {seccionRooftop(id).nombre}
                  {on && <span className="absolute inset-x-2 bottom-0 h-0.5 bg-brand-gold" />}
                </Link>
              );
            })}
          </nav>

          {datos ? (
            // key: al cambiar de sección, formularios y vista en vivo arrancan de cero.
            <Seccion key={seccion} id={seccion} datos={datos} />
          ) : (
            <p role="alert" className="max-w-xl rounded-sm border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-200">
              No se pudo cargar esta sección. Recargá la página en unos segundos.
            </p>
          )}
        </div>
      </GuardiaCambiosProvider>
    </div>
  );
}

// Bloques bien separados; el borde izquierdo se marca donde se está trabajando.
const bloque = "rounded-sm border border-l-4 border-white/10 border-l-neutral-800 p-4 transition-colors focus-within:border-l-white";

function Seccion({ id, datos }: { id: SeccionRooftopId; datos: DatosRooftop }) {
  const { nombre, descripcion, textos, lista } = seccionRooftop(id);
  const [borradorTextos, setBorradorTextos] = useState(datos.textos);
  const [enEdicion, setEnEdicion] = useState<ItemRooftop | null>(null);

  // PreviewHost lo valida con Zod antes de dibujarlo.
  const draft = useMemo(
    () => ({ seccion: id, textos: borradorTextos ?? {}, items: itemsEnVivo(datos.items ?? [], enEdicion) }) as RooftopDraft,
    [id, borradorTextos, datos.items, enEdicion]
  );

  return (
    <ConEspejo espejo={<PreviewFrame clave="rooftop" draft={draft} />}>
      <p className="text-sm text-neutral-400">{descripcion}</p>
      {textos && datos.textos && (
        <div className={bloque}>
          <TextosRooftop nombre={nombre} textos={textos} iniciales={datos.textos} onBorrador={setBorradorTextos} />
        </div>
      )}
      {lista && datos.items && (
        <div className={bloque}>
          <ListaRooftop lista={lista} items={datos.items} onBorrador={setEnEdicion} />
        </div>
      )}
    </ConEspejo>
  );
}

/** Lo visible, con el elemento abierto en su lugar (se ve aunque esté oculto: se está editando). */
function itemsEnVivo(items: ItemRooftop[], enEdicion: ItemRooftop | null): ItemRooftop[] {
  if (!enEdicion) return items.filter((i) => i.activo);
  const existe = items.some((i) => i.id === enEdicion.id);
  const lista = items.filter((i) => i.activo || i.id === enEdicion.id).map((i) => (i.id === enEdicion.id ? enEdicion : i));
  return existe ? lista : [...lista, enEdicion];
}
