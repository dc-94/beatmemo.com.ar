"use client";
// src/components/admin/relacionados/RelacionadoPanel.tsx
// Elige la lista según el tipo de contenido relacionado de la sección.
// Mientras llegan los datos de la sección nueva muestra un esqueleto (nunca
// los platos de la sección anterior).
import PlatosLista from "./PlatosLista";
import FotosLista from "./FotosLista";
import WhiskiesLista from "./WhiskiesLista";
import RecorridoLista from "./RecorridoLista";
import type { ContenidoClave, Relacionado } from "@/lib/contenido-registro";
import type { DatosRelacionado } from "@/lib/contenido-relacionado";

interface Props {
  clave: ContenidoClave;
  rel: Relacionado;
  datos: DatosRelacionado | null;
}

export default function RelacionadoPanel({ clave, rel, datos }: Props) {
  if (!datos || datos.clave !== clave) return <Esqueleto />;

  switch (datos.tipo) {
    case "error":
      return (
        <p className="rounded-lg border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-200">
          No se pudo cargar. Recargá la página en unos segundos.
        </p>
      );
    case "platos":
    case "destacados":
      return (
        <PlatosLista
          items={datos.items}
          categorias={datos.categorias}
          faceta={rel.tipo === "platos" ? rel.faceta : null}
          nombre={rel.nombre}
        />
      );
    case "fotos":
      return <FotosLista fotos={datos.fotos} soloHome={rel.tipo === "fotos" && rel.soloHome} />;
    case "whiskies":
      return <WhiskiesLista whiskies={datos.whiskies} />;
    case "recorrido":
      return <RecorridoLista fotos={datos.recorrido} />;
  }
}

function Esqueleto() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Cargando">
      <div className="h-5 w-40 rounded bg-white/5 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-20 rounded-lg bg-white/5 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
