// src/components/home/PromoSection.tsx
import { publicClient } from "@/lib/supabase/public";
import { registrarError } from "@/lib/system-log";
import { hoyAR } from "@/utils/date";
import PromoCard from "./PromoCard";
import { isPromoVigente, resolveVencimiento, proximaVigencia , type PromoData} from "@/lib/promo-helpers";

export default async function PromoSection() {
  const { data, error } = await publicClient
    .from("promociones")
    .select("id, tipo, titulo, descripcion, entidad, imagen_url, logo_url, alt_texto, dias_semana, fecha_desde, fecha_hasta, activo, prioridad")
    .eq("is_deleted", false)
    .eq("activo", true)
    .or(`fecha_hasta.is.null,fecha_hasta.gte.${hoyAR()}`)
    .order("prioridad", { ascending: false });

  if (error) {
    console.error("[DATA_ERROR][PromoSection]", JSON.stringify(error));
    await registrarError({
      mensaje: `[PromoSection] ${error.message}`,
      clave: `promos:home:${error.code ?? "UNKNOWN"}`,
      detalle: error.details,
    });
    return null;
  }

  const todas = (data ?? []) as PromoData[];
  if (todas.length === 0) return null;

  // Las vigentes HOY van primero (con su urgencia); las demás después,
  // apagadas. Dentro de cada grupo, respeta la prioridad ya ordenada.
  const ordenadas = [...todas].sort((a, b) => {
    const va = isPromoVigente(a) ? 0 : 1;
    const vb = isPromoVigente(b) ? 0 : 1;
    return va - vb;
  });

  const promos = ordenadas.slice(0, 6); // tope: vigentes + algunas próximas

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20" aria-labelledby="promos">
      <h2 id="promos" className="mb-6 font-serif text-3xl lg:text-4xl text-brand-white-100">
        Promos de la semana
      </h2>

      {/* Una sola lista: en el celular se desliza de costado, desde tablet es una grilla. */}
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {promos.map((p) => {
          const vigente = isPromoVigente(p);
          return (
            <li key={`${p.titulo}-${p.entidad}`} className="w-[85%] shrink-0 snap-start sm:w-auto">
              <PromoCard
                promo={p}
                vigente={vigente}
                vencimiento={vigente ? resolveVencimiento(p) : null}
                cuandoVuelve={vigente ? null : proximaVigencia(p)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
