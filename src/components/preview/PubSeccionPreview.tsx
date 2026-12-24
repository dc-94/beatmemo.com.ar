// src/components/preview/PubSeccionPreview.tsx
// Espejo de una sección de /pub: los MISMOS componentes que la página pública,
// con los contenidos ya mezclados con el borrador (eso lo hace PreviewHost).
import SeccionEspacio from "@/components/pub/SeccionEspacio";
import FacetaCafe from "@/components/pub/FacetaCafe";
import FacetaEjecutivo from "@/components/pub/FacetaEjecutivo";
import FacetaCocina from "@/components/pub/FacetaCocina";
import SellosCocina from "@/components/pub/SellosCocina";
import FacetaHappyHour from "@/components/pub/FacetaHappyHour";
import FacetaBarra from "@/components/pub/FacetaBarra";
import SeccionWhisky from "@/components/pub/SeccionWhisky";
import { entrada } from "@/lib/contenido-registro";
import type { PubSeccionClave } from "@/lib/preview/protocol";
import type { PubSeccionDatos } from "@/lib/preview/pub-seccion";

/** Mismas condiciones con las que cada componente decide no renderizarse. */
function estaVacia(clave: PubSeccionClave, d: PubSeccionDatos): boolean {
  switch (clave) {
    case "pub_espacio": return d.fotos.length === 0;
    case "pub_cafe":
    case "pub_ejecutivo":
    case "pub_barra": return d.items.length === 0;
    case "pub_cocina": return d.items.length === 0 && d.variedades.length === 0;
    case "pub_variedades": return d.variedades.length === 0;
    case "pub_whisky": return d.whiskies.length === 0;
    default: return false;
  }
}

export default function PubSeccionPreview({ clave, datos }: { clave: PubSeccionClave; datos: PubSeccionDatos }) {
  if (estaVacia(clave, datos)) {
    const rel = entrada(clave).relacionado;
    return (
      <p className="p-10 text-center text-sm text-neutral-500">
        Esta sección no aparece en el sitio porque no tiene {rel ? rel.nombre.toLowerCase() : "contenido"} visibles.
        {rel && <> Agregalos en la pestaña «{rel.nombre}».</>}
      </p>
    );
  }

  const c = datos.contenidos;
  const { items, variedades, fotos, whiskies } = datos;
  switch (clave) {
    case "pub_espacio": return <SeccionEspacio contenido={c.pub_espacio ?? null} fotos={fotos} />;
    case "pub_cafe": return <FacetaCafe contenido={c.pub_cafe ?? null} items={items} />;
    case "pub_ejecutivo": return <FacetaEjecutivo contenido={c.pub_ejecutivo ?? null} items={items} />;
    case "pub_cocina":
    case "pub_variedades":
      return <FacetaCocina contenido={c.pub_cocina ?? null} contenidoVariedad={c.pub_variedades ?? null} items={items} variedades={variedades} />;
    case "pub_sello_1":
    case "pub_sello_2": return <SellosCocina sello1={c.pub_sello_1 ?? null} sello2={c.pub_sello_2 ?? null} />;
    case "pub_hh": return <FacetaHappyHour contenido={c.pub_hh ?? null} />;
    case "pub_barra": return <FacetaBarra contenido={c.pub_barra ?? null} items={items} />;
    case "pub_whisky": return <SeccionWhisky contenido={c.pub_whisky ?? null} whiskies={whiskies} />;
  }
}
