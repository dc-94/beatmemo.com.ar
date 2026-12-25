// src/app/admin/(dashboard)/contenido/page.tsx
import { createClient } from "@/lib/supabase/server";
import ContenidoClient, { type Vista } from "@/components/admin/ContenidoClient";
import { getRelacionado } from "@/lib/contenido-relacionado";
import {
  CLAVES_EN_CONTENIDO,
  GRUPOS_CONTENIDO,
  entrada,
  isContenidoClave,
  type ContenidoClave,
  type GrupoContenido,
} from "@/lib/contenido-registro";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function ContenidoPage({ searchParams }: { searchParams: SP }) {
  // URL → estado inicial. Todo se valida contra el registro: un ?seccion=
  // inventado (o de una sección que no se edita acá) se ignora.
  const sp = await searchParams;
  const pSeccion = typeof sp.seccion === "string" ? sp.seccion : "";
  const pGrupo = typeof sp.grupo === "string" ? sp.grupo.toLowerCase() : "";

  const seccion: ContenidoClave | null =
    isContenidoClave(pSeccion) && entrada(pSeccion).grupo ? pSeccion : null;
  const grupo: GrupoContenido =
    (seccion && entrada(seccion).grupo) ||
    GRUPOS_CONTENIDO.find((g) => g.toLowerCase() === pGrupo) ||
    GRUPOS_CONTENIDO[0];
  const vista: Vista = seccion && entrada(seccion).relacionado && sp.vista === "contenido" ? "contenido" : "textos";

  // Textos de todas las secciones (filas chicas) + el contenido relacionado
  // SOLO de la sección abierta, en paralelo.
  const supabase = await createClient();
  const [{ data, error }, relacionado] = await Promise.all([
    supabase
      .from("site_content")
      .select("clave, imagen_url, imagen_bn, alt_texto, titulo, subtitulo, cuerpo, cta_mostrar, cta_texto, cta_link, slides, lista")
      .in("clave", CLAVES_EN_CONTENIDO),
    seccion ? getRelacionado(seccion) : Promise.resolve(null),
  ]);

  if (error) {
    console.error("[CONTENIDO]", error);
    return (
      <div className="max-w-xl rounded-lg border border-red-900/60 bg-red-950/30 p-5 text-sm text-red-200">
        No se pudo cargar el contenido. Recargá la página en unos segundos.
      </div>
    );
  }

  return (
    <ContenidoClient
      secciones={data ?? []}
      grupoInicial={grupo}
      seccionInicial={seccion}
      vistaInicial={vista}
      relacionado={relacionado}
    />
  );
}
